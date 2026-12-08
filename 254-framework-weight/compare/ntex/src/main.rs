// The two pages in ntex: / is plain text, /counter is a form that posts its count.
use ntex::{SharedCfg, web::{self, App, HttpResponse, HttpServer}};
use serde::Deserialize;

const HELLO: &str = r#"<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Hello</title></head><body><h1>Hello, world</h1><p>This page is plain text.</p></body></html>"#;

fn page(count: u64) -> String {
    format!(
        r#"<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Counter</title></head><body><h1>Counter</h1><p>Count: {count}</p><form method="post" action="/counter"><input type="hidden" name="count" value="{count}"><button>+1</button></form></body></html>"#
    )
}

#[derive(Deserialize)]
struct Count {
    count: u64,
}

fn html(body: impl Into<String>) -> HttpResponse {
    HttpResponse::Ok().content_type("text/html; charset=utf-8").body(body.into())
}

#[web::get("/")]
async fn hello() -> HttpResponse {
    html(HELLO)
}

#[web::get("/counter")]
async fn counter() -> HttpResponse {
    html(page(0))
}

#[web::post("/counter")]
async fn add(c: web::types::Form<Count>) -> HttpResponse {
    html(page(c.count + 1))
}

#[ntex::main]
async fn main() -> std::io::Result<()> {
    let port: u16 = std::env::var("PORT").unwrap_or("3000".into()).parse().unwrap();
    HttpServer::new(async |_| App::new().service(hello).service(counter).service(add))
        .bind(("127.0.0.1", port), SharedCfg::new("app"))?
        .run()
        .await
}
