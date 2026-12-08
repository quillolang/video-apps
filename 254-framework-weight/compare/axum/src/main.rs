// The two pages in Axum: / is plain text, /counter is a form that posts its count.
use axum::{Form, Router, response::Html, routing::get};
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

async fn hello() -> Html<&'static str> {
    Html(HELLO)
}

async fn counter() -> Html<String> {
    Html(page(0))
}

async fn add(Form(c): Form<Count>) -> Html<String> {
    Html(page(c.count + 1))
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(hello)).route("/counter", get(counter).post(add));
    let port = std::env::var("PORT").unwrap_or("3000".into());
    let listener = tokio::net::TcpListener::bind(format!("127.0.0.1:{port}")).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
