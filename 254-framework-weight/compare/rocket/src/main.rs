// The two pages in Rocket: / is plain text, /counter is a form that posts its count.
#[macro_use]
extern crate rocket;
use rocket::{form::Form, response::content::RawHtml};

const HELLO: &str = r#"<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Hello</title></head><body><h1>Hello, world</h1><p>This page is plain text.</p></body></html>"#;

fn page(count: u64) -> String {
    format!(
        r#"<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Counter</title></head><body><h1>Counter</h1><p>Count: {count}</p><form method="post" action="/counter"><input type="hidden" name="count" value="{count}"><button>+1</button></form></body></html>"#
    )
}

#[derive(FromForm)]
struct Count {
    count: u64,
}

#[get("/")]
fn hello() -> RawHtml<&'static str> {
    RawHtml(HELLO)
}

#[get("/counter")]
fn counter() -> RawHtml<String> {
    RawHtml(page(0))
}

#[post("/counter", data = "<c>")]
fn add(c: Form<Count>) -> RawHtml<String> {
    RawHtml(page(c.count + 1))
}

// The address and port come from ROCKET_ADDRESS and ROCKET_PORT (side.json sets them from PORT).
#[launch]
fn rocket() -> _ {
    rocket::build().mount("/", routes![hello, counter, add])
}
