use crate::{
    Result, Value, json,
    lnbits::extension::{host as wit, utils_lightning as lightning, utils_lnurl},
    model::*,
};
use serde::{Serialize, de::DeserializeOwned};

pub fn id(prefix: &str) -> String {
    wit::random_id(&wit::RandomIdRequest {
        prefix: prefix.into(),
    })
    .id
}

pub fn random(players: u32) -> Result<usize> {
    let hash = lightning::random_secret_and_hash(lightning::Entropy { length: 32 }).hash;
    let sample = u64::from_str_radix(hash.get(..16).ok_or("Missing entropy.")?, 16)
        .map_err(|_| "Invalid entropy.")?;
    draw(sample, players)
}

pub fn read<T: DeserializeOwned>(table: &str, key: &str) -> Result<Option<T>> {
    read_in(table, key, None)
}

fn read_in<T: DeserializeOwned>(table: &str, key: &str, tx_id: Option<&str>) -> Result<Option<T>> {
    wit::storage_get(&wit::StorageGetRequest {
        tx_id: tx_id.map(str::to_owned),
        table: table.into(),
        id: key.into(),
    })
    .data_json
    .map(|s| {
        let row: Value = serde_json::from_str(&s).map_err(|_| "Invalid row.")?;
        unpack(&row)
    })
    .transpose()
}

pub fn get<T: DeserializeOwned>(table: &str, key: &str) -> Result<T> {
    read(table, key)?.ok_or("Record not found.")
}

pub fn save(table: &str, key: &str, data: &impl Serialize) -> Result<()> {
    save_in(table, key, data, None)
}

fn save_in(table: &str, key: &str, data: &impl Serialize, tx_id: Option<&str>) -> Result<()> {
    let mut row =
        json!({"id":key,"state":serde_json::to_string(data).map_err(|_|"Invalid record.")?});
    match table {
        "games" => row["wallet"] = json!(data)["wallet"].clone(),
        "tickets" => row["game"] = json!(data)["game"].clone(),
        _ => (),
    }
    if !wit::storage_set(&wit::StorageSetRequest {
        tx_id: tx_id.map(str::to_owned),
        table: table.into(),
        data_json: row.to_string(),
    })
    .ok
    {
        return Err("Storage failed.");
    }
    Ok(())
}

pub fn page<T: DeserializeOwned>(table: &str, offset: u32, limit: u32) -> Result<Vec<T>> {
    let data = wit::storage_get_paginated(&wit::StoragePaginatedRequest {
        table: table.into(),
        filters_json: "{}".into(),
        limit,
        offset,
        search: String::new(),
        search_fields: vec![],
        sort_by: "id".into(),
        descending: false,
    });
    let rows: Vec<Value> = serde_json::from_str(&data.rows_json).map_err(|_| "Invalid page.")?;
    rows.iter().map(unpack).collect()
}

pub fn wallets() -> Vec<Value> {
    wit::list_user_wallets(&wit::WalletsRequest {
        wallet_type: Some("lightning".into()),
    })
    .wallets
    .into_iter()
    .filter(|w| w.receiving_ready && w.wallet_type == "lightning")
    .map(|w| json!({"value":w.id,"label":w.name}))
    .collect()
}

pub fn issue(g: &Game, addr: String) -> Result {
    let limits = utils_lnurl::resolve(&utils_lnurl::Address {
        lnurl: addr.clone(),
    });
    let (prize, _) = g.prizes();
    if limits.min_sendable_msat > net(g.buy_in, g.fee_bps) * 1000
        || limits.max_sendable_msat < prize * 1000
    {
        return Err("Lightning Address cannot accept the refund or prize.");
    }
    let invoice = wit::create_invoice_public(&wit::InvoicePublicRequest {
        source_id: g.id.clone(),
        amount: g.buy_in as f64,
        currency: "sat".into(),
        memo: format!("Coinflip {}", g.name),
        extra: vec![],
        description_hash: None,
        unhashed_description: None,
    });
    let decoded = lightning::decode_invoice(&lightning::Bolt {
        bolt11: invoice.payment_request.clone(),
    });
    if decoded.payment_hash.as_ref() != Some(&invoice.payment_hash)
        || decoded.amount_msat != Some(g.buy_in * 1000)
        || read::<Ticket>("tickets", &invoice.payment_hash)?.is_some()
    {
        return Err("Invalid invoice.");
    }
    let ticket = Ticket {
        game: g.id.clone(),
        receipt: id("receipt"),
        entry: Entry {
            hash: invoice.payment_hash.clone(),
            address: addr,
        },
    };
    save("tickets", &invoice.payment_hash, &ticket)?;
    Ok(
        json!({"payment_hash":invoice.payment_hash,"payment_request":invoice.payment_request,"receipt":ticket.receipt}),
    )
}

pub fn settlement(g: &Game, t: &Ticket) -> InvoiceState {
    let status = wit::invoice_status(&wit::InvoiceStatusRequest {
        payment_hash: t.entry.hash.clone(),
        source_id: g.id.clone(),
    });
    InvoiceState::from_status(
        status.paid,
        status.pending,
        status.failed,
        status.amount_msat,
        g.buy_in,
    )
}

pub fn admit(verified: &Game, entry: &Entry) -> Result<(Game, bool, Option<Payout>)> {
    transaction(|tx| {
        let mut game: Game = read_in("games", &verified.id, Some(tx))?.ok_or("Unknown game.")?;
        if game.wallet != verified.wallet
            || game.buy_in != verified.buy_in
            || game.id != verified.id
        {
            return Err("Game changed during settlement.");
        }
        let late = game.admit(entry, random)?;
        if !late {
            save_in("games", &game.id, &game, Some(tx))?;
        }
        let due = game
            .obligation(entry, late)
            .map(|p| reserve(tx, p))
            .transpose()?;
        Ok((game, late, due))
    })
}

pub fn reserve(tx: &str, due: Payout) -> Result<Payout> {
    if let Some(current) = read_in::<Payout>("payouts", &due.id, Some(tx))? {
        current.verify_obligation(&due)?;
        return Ok(current);
    }
    save_in("payouts", &due.id, &due, Some(tx))?;
    Ok(due)
}

// A verified ticket can resume fetching an invoice, never a submitted payment.
pub fn transfer(g: &Game, payout: Payout, description: &str) -> Result<Stage> {
    if payout.stage != Stage::AwaitingInvoice {
        return Ok(payout.stage);
    }
    let amount = payout.amount;
    let key = &payout.id;
    let offer = wit::pay_lnurl(&wit::FetchRequest {
        wallet_id: g.wallet.clone(),
        lnurl: payout.address.clone(),
        amount: amount as f64,
        fetch_only: true,
    });
    let Some(bolt11) = offer.payment_request.filter(|_| offer.ok) else {
        return Ok(Stage::AwaitingInvoice);
    };
    let decoded = lightning::decode_invoice(&lightning::Bolt {
        bolt11: bolt11.clone(),
    });
    let hash = decoded.payment_hash.ok_or("Missing payout hash.")?;
    let mut payout = transaction(|tx| {
        let mut current: Payout = read_in("payouts", key, Some(tx))?.ok_or("Missing payout.")?;
        current.verify_obligation(&payout)?;
        if read_in::<String>("outgoing", &hash, Some(tx))?.is_some()
            || read_in::<Ticket>("tickets", &hash, Some(tx))?.is_some()
        {
            return Err("Duplicate payout invoice.");
        }
        current.start(hash.clone(), decoded.amount_msat.ok_or("Missing amount.")?)?;
        save_in("outgoing", &hash, key, Some(tx))?;
        save_in("payouts", key, &current, Some(tx))?;
        Ok(current)
    })?;
    let result = wit::pay_invoice(&wit::PayRequest {
        wallet_id: g.wallet.clone(),
        payment_request: bolt11,
        max_sat: amount,
        description: description.into(),
    });
    payout.finish(
        result.payment_hash,
        result.ok && result.success && result.amount_msat == amount * 1000,
        result.pending,
    );
    save("payouts", key, &payout)?;
    Ok(payout.stage)
}

pub fn refresh(g: &Game, p: &mut Payout) -> Result<()> {
    let hash = p.hash.clone().ok_or("No payment has been attempted.")?;
    let result = wit::refresh_payment(&wit::RefreshRequest {
        wallet_id: g.wallet.clone(),
        checking_id: hash,
    });
    p.finish(
        Some(result.payment_hash),
        result.success && result.amount_msat == p.amount * 1000,
        result.pending,
    );
    save("payouts", &p.id, p)
}

fn unpack<T: DeserializeOwned>(row: &Value) -> Result<T> {
    serde_json::from_str(row["state"].as_str().ok_or("Missing state.")?)
        .map_err(|_| "Invalid state.")
}

pub fn transaction<T>(op: impl FnOnce(&str) -> Result<T>) -> Result<T> {
    let tx = wit::storage_start_transaction();
    match op(&tx.tx_id) {
        Ok(value) if wit::storage_commit_transaction(&tx).ok => Ok(value),
        Ok(_) => Err("Storage commit failed."),
        Err(error) => {
            wit::storage_rollback_transaction(&tx);
            Err(error)
        }
    }
}
