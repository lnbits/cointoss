use crate::{Result, Value, host::*, json, model::*, parse};

pub fn settings(v: Value) -> Result {
    let offset = v["offset"]
        .as_str()
        .unwrap_or("0")
        .parse()
        .map_err(|_| "Invalid offset.")?;
    Ok(
        json!({"settings":page::<Settings>("settings",0,1)?.pop(),"wallets":wallets(),
        "payouts":page::<Payout>("payouts",offset,20)?}),
    )
}

pub fn save_settings(v: Value) -> Result {
    let mut s: Settings = parse(v)?;
    s.validate(&wallets())?;
    if let Some(old) = page::<Settings>("settings", 0, 1)?.pop() {
        if s.id != old.id {
            return Err("Unknown settings.");
        }
    } else {
        if !s.id.is_empty() {
            return Err("Unknown settings.");
        }
        s.id = id("settings");
    }
    save("settings", &s.id, &s)?;
    Ok(json!(s))
}

pub fn create_game(v: Value) -> Result {
    let input: NewGame = parse(v)?;
    let s: Settings = get("settings", &input.settings_id)?;
    s.validate(&wallets())?;
    let game = Game::new(input, &s, id("game"))?;
    save("games", &game.id, &game)?;
    Ok(game.public())
}

pub fn show_game(v: Value) -> Result {
    Ok(game(&v)?.public())
}

pub fn join(v: Value) -> Result {
    let game = game(&v)?;
    let s: Settings = get("settings", &game.settings_id)?;
    if !s.enabled || s.wallet_id != game.wallet || game.winner.is_some() {
        return Err("The game is full or disabled.");
    }
    issue(&game, address(key(&v, "ln_address")?)?)
}

pub fn status(v: Value) -> Result {
    let game = game(&v)?;
    let ticket: Ticket = get("tickets", key(&v, "payment_hash")?)?;
    if ticket.game != game.id || v["receipt"] != ticket.receipt {
        return Err("Invalid receipt.");
    }
    process(game, ticket)
}

pub fn paid(v: Value) -> Result {
    let ticket: Ticket = get("tickets", key(&v, "paymentHash")?)?;
    let game: Game = get("games", &ticket.game)?;
    game.verify(&ticket, &v)?;
    process(game, ticket)
}

pub fn reconcile(v: Value) -> Result {
    let mut payout: Payout = get("payouts", key(&v, "id")?)?;
    let game: Game = get("games", &payout.game)?;
    if !matches!(payout.stage, Stage::Paid | Stage::AwaitingInvoice) {
        refresh(&game, &mut payout)?;
    }
    // Return a private ticket to its owner so the public status route can
    // resume an unsubmitted payment under the background grant. An authenticated
    // export must never issue a payment using the owner's interactive authority.
    if payout.stage == Stage::AwaitingInvoice
        || (payout.stage == Stage::Paid && payout.id.starts_with("winner_"))
    {
        let hash = match payout.id.strip_prefix("refund_") {
            Some(hash) => hash,
            None => &game.players[game.winner.ok_or("Missing winner.")?].hash,
        };
        let ticket: Ticket = get("tickets", hash)?;
        if ticket.game != game.id {
            return Err("Unrelated payout.");
        }
        return Ok(
            json!({"game":game.id,"resume":{"payment_hash":hash,"receipt":ticket.receipt,"settings_id":game.settings_id}}),
        );
    }
    Ok(json!({"stage":payout.stage}))
}

fn process(mut game: Game, ticket: Ticket) -> Result {
    match settlement(&game, &ticket) {
        InvoiceState::Pending => return Ok(json!({"status":"pending"})),
        InvoiceState::Failed => return Ok(json!({"status":"failed"})),
        InvoiceState::Paid => (),
    }
    let entry = ticket.entry;
    let late = game.admit(&entry, random)?;
    if late {
        let state = transfer(
            &game,
            format!("refund_{}", entry.hash),
            &entry.address,
            net(game.buy_in, game.fee_bps),
            "Refund. Coinflip game was full.",
        )?;
        return Ok(json!({"status":"refund","payment":state}));
    }
    save("games", &game.id, &game)?;
    let Some(index) = game.winner else {
        return Ok(json!({"status":"paid"}));
    };
    let winner = &game.players[index];
    let (amount, tribute) = game.prizes();
    let state = transfer(
        &game,
        format!("winner_{}", game.id),
        &winner.address,
        amount,
        "You flipping won the coinflip!",
    )?;
    if state == Stage::Paid && tribute > 0 {
        transfer(
            &game,
            format!("tribute_{}", game.id),
            "lnbits@nostr.com",
            tribute,
            "Tribute to support LNbits",
        )?;
    }
    Ok(
        json!({"status":if entry.hash==winner.hash{"won"}else{"lost"},"winner":winner.address,"payment":state}),
    )
}

fn game(v: &Value) -> Result<Game> {
    let game: Game = get("games", key(v, "game")?)?;
    if v.get("settings_id").unwrap_or(&v["settingsId"]) != &game.settings_id {
        return Err("Unknown game.");
    }
    Ok(game)
}

fn key<'a>(v: &'a Value, k: &str) -> Result<&'a str> {
    v[k].as_str()
        .filter(|s| !s.is_empty() && s.len() <= 128)
        .ok_or("Missing identifier.")
}
