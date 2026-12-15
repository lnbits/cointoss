use crate::{Result, Value, json};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone)]
pub struct Settings {
    #[serde(default)]
    pub id: String,
    pub wallet_id: String,
    pub max_players: u32,
    pub max_bet: u64,
    pub enabled: bool,
    pub haircut: f64,
}

impl Settings {
    pub fn validate(&self, wallets: &[Value]) -> Result<()> {
        if !wallets.iter().any(|w| w["value"] == self.wallet_id) {
            return Err("Choose an owned Lightning wallet.");
        }
        if !(2..=1000).contains(&self.max_players)
            || self.max_bet == 0
            || self.max_bet > 2_100_000_000_000_000 / u64::from(self.max_players)
        {
            return Err("Invalid game limits.");
        }
        basis_points(self.haircut)?;
        Ok(())
    }
}

#[derive(Serialize, Deserialize, Clone)]
pub struct Game {
    pub id: String,
    pub settings_id: String,
    pub wallet: String,
    pub name: String,
    pub number_of_players: u32,
    pub buy_in: u64,
    pub fee_bps: u64,
    pub players: Vec<Entry>,
    pub winner: Option<usize>,
}
#[derive(Serialize, Deserialize, Clone)]
pub struct Entry {
    pub hash: String,
    pub address: String,
}
#[derive(Deserialize)]
pub struct NewGame {
    pub settings_id: String,
    pub name: String,
    pub number_of_players: u32,
    pub buy_in: u64,
}
impl Game {
    pub fn new(input: NewGame, s: &Settings, id: String) -> Result<Self> {
        if !s.enabled || s.id != input.settings_id {
            return Err("Game creation disabled or invalid settings.");
        }
        if !(2..=s.max_players).contains(&input.number_of_players)
            || !(1..=s.max_bet).contains(&input.buy_in)
        {
            return Err("Buy-in or player count outside the configured limits.");
        }
        let name = input.name.trim();
        if name.is_empty() || name.len() > 120 {
            return Err("A title is required (120 bytes maximum).");
        }
        let fee_bps = basis_points(s.haircut)?;
        if net(input.buy_in, fee_bps) == 0 {
            return Err("Registration fee leaves less than one sat for a refund.");
        }
        Ok(Self {
            id,
            settings_id: s.id.clone(),
            wallet: s.wallet_id.clone(),
            name: name.into(),
            number_of_players: input.number_of_players,
            buy_in: input.buy_in,
            fee_bps,
            players: vec![],
            winner: None,
        })
    }

    pub fn public(&self) -> Value {
        json!({"id":self.id,"name":self.name,"number_of_players":self.number_of_players,"buy_in":self.buy_in,
            "haircut":self.fee_bps as f64/100.0,"completed":self.winner.is_some(),
            "winner":self.winner.map(|i|self.players[i].address.as_str())})
    }
    pub fn prizes(&self) -> (u64, u64) {
        let pot = self.buy_in * u64::from(self.number_of_players);
        let fee = (u128::from(pot) * u128::from(self.fee_bps) / 10_000) as u64;
        (net(pot, self.fee_bps), fee / 50)
    }
    // A single saved game row records both admission and the final draw.
    pub fn admit(
        &mut self,
        entry: &Entry,
        random: impl FnOnce(u32) -> Result<usize>,
    ) -> Result<bool> {
        if self.players.iter().any(|p| p.hash == entry.hash) {
            return Ok(false);
        }
        if self.winner.is_some() {
            return Ok(true);
        }
        if self.players.len() + 1 == self.number_of_players as usize {
            let i = random(self.number_of_players)?;
            if i >= self.number_of_players as usize {
                return Err("Invalid draw.");
            }
            self.winner = Some(i);
        }
        self.players.push(entry.clone());
        Ok(false)
    }
    pub fn obligation(&self, entry: &Entry, late: bool) -> Option<Payout> {
        if late {
            return Some(Payout::new(
                self,
                format!("refund_{}", entry.hash),
                &entry.address,
                net(self.buy_in, self.fee_bps),
            ));
        }
        let winner = &self.players[self.winner?];
        Some(Payout::new(
            self,
            format!("winner_{}", self.id),
            &winner.address,
            self.prizes().0,
        ))
    }
    pub fn verify(&self, ticket: &Ticket, event: &Value) -> Result<()> {
        if event["status"] != "success"
            || event["pending"] != false
            || event["extension"] != "cointoss"
            || event["paymentHash"] != ticket.entry.hash
            || event["amount"] != self.buy_in * 1000
            || event["walletId"] != self.wallet
            || event["extra"]["source_id"] != self.id
            || ticket.game != self.id
        {
            return Err("Unrelated payment.");
        }
        Ok(())
    }
}

#[derive(Debug, PartialEq)]
pub enum InvoiceState {
    Pending,
    Failed,
    Paid,
}

impl InvoiceState {
    pub fn from_status(paid: bool, pending: bool, failed: bool, msat: i64, buy_in: u64) -> Self {
        if failed {
            Self::Failed
        } else if paid && !pending && msat == (buy_in * 1000) as i64 {
            Self::Paid
        } else {
            Self::Pending
        }
    }
}

#[derive(Serialize, Deserialize)]
pub struct Ticket {
    pub game: String,
    pub receipt: String,
    pub entry: Entry,
}

#[derive(Serialize, Deserialize, Clone, PartialEq, Debug)]
#[serde(rename_all = "snake_case")]
pub enum Stage {
    AwaitingInvoice,
    Sending,
    Pending,
    Paid,
    Review,
}
#[derive(Serialize, Deserialize, Clone)]
pub struct Payout {
    pub id: String,
    pub game: String,
    pub address: String,
    pub amount: u64,
    pub hash: Option<String>,
    pub stage: Stage,
}
impl Payout {
    pub fn new(game: &Game, id: String, address: &str, amount: u64) -> Self {
        Self {
            id,
            game: game.id.clone(),
            address: address.to_owned(),
            amount,
            hash: None,
            stage: Stage::AwaitingInvoice,
        }
    }
    pub fn verify_obligation(&self, due: &Self) -> Result<()> {
        if self.id != due.id
            || self.game != due.game
            || self.address != due.address
            || self.amount != due.amount
        {
            return Err("Payout details changed.");
        }
        Ok(())
    }
    pub fn start(&mut self, hash: String, msat: u64) -> Result<()> {
        if self.stage != Stage::AwaitingInvoice
            || msat != self.amount * 1000
            || hash.len() != 64
            || !hash.bytes().all(|c| c.is_ascii_hexdigit())
        {
            return Err("Invalid or already submitted payout.");
        }
        self.hash = Some(hash);
        self.stage = Stage::Sending;
        Ok(())
    }
    pub fn finish(&mut self, hash: Option<String>, confirmed: bool, pending: bool) {
        if self.stage == Stage::Paid {
            return;
        }
        self.stage = if self.hash.is_none() || self.hash != hash {
            Stage::Review
        } else if pending {
            Stage::Pending
        } else if confirmed {
            Stage::Paid
        } else {
            Stage::Review
        };
    }
}
pub fn net(amount: u64, bps: u64) -> u64 {
    (u128::from(amount) * u128::from(10_000 - bps) / 10_000) as u64
}
pub fn basis_points(percent: f64) -> Result<u64> {
    let n = percent * 100.0;
    if !(0.0..=10_000.0).contains(&n) || (n - n.round()).abs() > 1e-8 {
        return Err("Fee must be between 0 and 100 with at most two decimal places.");
    }
    Ok(n.round() as u64)
}
pub fn draw(sample: u64, count: u32) -> Result<usize> {
    let n = u64::from(count);
    if n < 2 || sample >= u64::MAX - u64::MAX % n {
        return Err("Draw rejected. Retry settlement.");
    }
    Ok((sample % n) as usize)
}
pub fn address(input: &str) -> Result<String> {
    let addr = input.trim();
    if addr.len() > 254
        || !addr.is_ascii()
        || addr.contains([',', ' ', '/', '?', '#'])
        || !addr.split_once('@').is_some_and(|(user, domain)| {
            !user.is_empty() && domain.contains('.') && !domain.contains('@')
        })
    {
        return Err("Enter a valid Lightning Address.");
    }
    Ok(addr.to_lowercase())
}
