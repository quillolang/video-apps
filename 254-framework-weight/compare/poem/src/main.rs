// The two pages in Poem: / is plain text, /counter is a form that posts its count.
use poem::{Route, Server, get, handler, listener::TcpListener, web::{Form, Html}};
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

#[handler]
fn hello() -> Html<&'static str> {
    Html(HELLO)
}

#[handler]
fn counter() -> Html<String> {
    Html(page(0))
}

#[handler]
fn add(Form(c): Form<Count>) -> Html<String> {
    Html(page(c.count + 1))
}

#[tokio::main]
async fn main() -> Result<(), std::io::Error> {
    let app = Route::new().at("/", get(hello)).at("/counter", get(counter).post(add));
    let port = std::env::var("PORT").unwrap_or("3000".into());
    Server::new(TcpListener::bind(format!("127.0.0.1:{port}"))).run(app).await
}
