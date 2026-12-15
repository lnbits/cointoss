use super::{json, model::*};
fn settings() -> Settings {
    Settings {
        id: "owner".into(),
        wallet_id: "wallet".into(),
        max_players: 5,
        max_bet: 1000,
        enabled: true,
        haircut: 5.0,
    }
}
fn game() -> Game {
    Game::new(
        NewGame {
            settings_id: "owner".into(),
            name: "game".into(),
            number_of_players: 2,
            buy_in: 1000,
        },
        &settings(),
        "g".into(),
    )
    .unwrap()
}
fn entry(hash: &str) -> Entry {
    Entry {
        hash: hash.into(),
        address: "player@example.org".into(),
    }
}
#[test]
fn fees_floor_to_whole_sats() {
    assert_eq!(basis_points(2.55), Ok(255));
    assert!(basis_points(0.001).is_err());
    assert!(basis_points(-0.2).is_err());
    assert_eq!(net(101, 100), 99);
    assert_eq!(game().prizes(), (1900, 2));
    assert_eq!(net(2_100_000_000_000_000, 5000), 1_050_000_000_000_000);
}
#[test]
fn only_owned_wallets() {
    assert!(settings().validate(&[json!({"value":"foreign"})]).is_err());
    assert!(settings().validate(&[json!({"value":"wallet"})]).is_ok());
}
#[test]
fn check_limits() {
    for (count, buy_in) in [(0, 1), (1, 100), (6, 2), (2, 0), (2, 1001)] {
        assert!(
            Game::new(
                NewGame {
                    settings_id: "owner".into(),
                    name: "x".into(),
                    number_of_players: count,
                    buy_in
                },
                &settings(),
                "x".into()
            )
            .is_err()
        );
    }
    assert!(draw(u64::MAX, 3).is_err());
    assert_eq!(draw(10, 3), Ok(1));
}
#[test]
fn addresses() {
    assert!(address("user@site.org,other@site.org").is_err());
    assert!(address("http://x@site.org").is_err());
    assert_eq!(address(" Play@Example.org ").unwrap(), "play@example.org");
}
#[test]
fn duplicate_and_late() {
    let mut g = game();
    g.admit(&entry("one"), |_| panic!()).unwrap();
    g.admit(&entry("one"), |_| panic!()).unwrap();
    assert_eq!(g.players.len(), 1);
    g.admit(&entry("two"), |_| Ok(1)).unwrap();
    let mut g: Game = serde_json::from_value(json!(g)).unwrap();
    assert!(!g.admit(&entry("two"), |_| panic!()).unwrap());
    assert!(g.admit(&entry("late"), |_| panic!()).unwrap());
    assert_eq!(g.players.len(), 2);
    assert_eq!(g.winner, Some(1));
    assert!(g.public().get("players").is_none());
    assert!(g.public().get("wallet").is_none());
}
#[test]
fn failed_draw_does_not_close() {
    let mut g = game();
    g.admit(&entry("one"), |_| panic!()).unwrap();
    assert!(g.admit(&entry("two"), |_| Err("entropy")).is_err());
    assert!(g.winner.is_none());
    assert_eq!(g.players.len(), 1);
}
#[test]
fn validate_payment_binding() {
    let ticket = Ticket {
        entry: entry("h"),
        receipt: "secret".into(),
        game: "g".into(),
    };
    let event = json!({"status":"success","pending":false,"extension":"cointoss","walletId":"wallet","paymentHash":"h","amount":1000000,"extra":{"source_id":"g"}});
    assert!(game().verify(&ticket, &event).is_ok());
    for k in [
        "walletId",
        "paymentHash",
        "extension",
        "pending",
        "amount",
        "extra",
        "status",
    ] {
        let mut bad = event.clone();
        bad[k] = json!(null);
        assert!(game().verify(&ticket, &bad).is_err());
    }
}
#[test]
fn interrupted_and_pending_payments_never_resubmit() {
    let mut p = Payout {
        id: "winner".into(),
        game: "g".into(),
        address: "x@site.org".into(),
        amount: 42,
        hash: None,
        stage: Stage::AwaitingInvoice,
    };
    let hash = "a".repeat(64);
    assert!(p.start(hash.clone(), 42).is_err());
    p.start(hash.clone(), 42000).unwrap();
    let mut p: Payout = serde_json::from_value(json!(p)).unwrap();
    for (ok, pending, state) in [
        (false, true, Stage::Pending),
        (false, false, Stage::Review),
        (true, false, Stage::Paid),
        (false, true, Stage::Paid),
    ] {
        assert!(p.start(hash.clone(), 42000).is_err());
        p.finish(Some(hash.clone()), ok, pending);
        assert_eq!(p.stage, state);
    }
}

#[test]
fn only_confirmed_exact_invoices_admit_entries() {
    use InvoiceState::{Failed, Paid, Pending};
    assert_eq!(InvoiceState::from_status(true, false, false, 2000, 2), Paid);
    assert_eq!(
        InvoiceState::from_status(true, false, true, 2000, 2),
        Failed
    );
    assert_eq!(
        InvoiceState::from_status(false, false, true, 2000, 2),
        Failed
    );
    assert_eq!(
        InvoiceState::from_status(false, true, false, 2000, 2),
        Pending
    );
    assert_eq!(
        InvoiceState::from_status(true, true, false, 2000, 2),
        Pending
    );
    assert_eq!(
        InvoiceState::from_status(true, false, false, 1999, 2),
        Pending
    );
}

#[test]
fn reservations_bind_exact_winner_and_refund_across_replays() {
    let mut g = game();
    let first = entry("first");
    let mut last = entry("last");
    last.address = "other@example.org".into();
    g.admit(&first, |_| Ok(0)).unwrap();
    assert!(g.obligation(&first, false).is_none());
    g.admit(&last, |_| Ok(0)).unwrap();
    let mut winner = g.obligation(&last, false).unwrap();
    assert_eq!(winner.address, first.address);
    assert_eq!(winner.amount, 1900);
    winner.start("1".repeat(64), 1_900_000).unwrap();
    let replay = g.obligation(&first, false).unwrap();
    winner.verify_obligation(&replay).unwrap();
    assert!(winner.start("2".repeat(64), 1_900_000).is_err());
    let mut refund = g.obligation(&entry("late"), true).unwrap();
    assert_eq!(refund.id, "refund_late");
    assert_eq!(refund.amount, 950);
    assert!(winner.verify_obligation(&refund).is_err());
    let original = refund.clone();
    refund.address = last.address;
    assert!(original.verify_obligation(&refund).is_err());
    refund.address = original.address.clone();
    refund.amount += 1;
    assert!(original.verify_obligation(&refund).is_err());
}
