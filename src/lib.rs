mod api;
mod host;
mod model;

use serde::de::DeserializeOwned;
use serde_json::{Value, json};
wit_bindgen::generate!({ path: "wasm/cointoss.wit", world: "cointoss", generate_all });
struct Extension;

type Result<T = Value> = std::result::Result<T, &'static str>;

fn parse<T: DeserializeOwned>(data: Value) -> Result<T> {
    serde_json::from_value(data).map_err(|_| "Invalid or missing parameters.")
}

fn run(input: String, f: fn(Value) -> Result) -> String {
    match serde_json::from_str::<Value>(&input)
        .map_err(|_| "Invalid JSON.")
        .and_then(f)
    {
        Ok(data) => json!({"ok":true,"data":data}),
        Err(error) => json!({"ok":false,"error":error}),
    }
    .to_string()
}

macro_rules! routes{
    ($($name:ident),*)=>{impl Guest for Extension{
        $(fn $name(input:String)->String{ run(input,api::$name) })*
    }};
}
routes!(
    settings,
    save_settings,
    create_game,
    reconcile,
    show_game,
    join,
    status,
    paid
);
export!(Extension);
#[cfg(test)]
mod tests;
