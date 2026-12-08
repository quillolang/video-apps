// The two pages in Salvo: / is plain text, /counter is a form that posts its count.
use salvo::prelude::*;

const HELLO: &str = r#"<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Hello</title></head><body><h1>Hello, world</h1><p>This page is plain text.</p></body></html>"#;

fn page(count: u64) -> String {
    format!(
        r#"<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Counter</title></head><body><h1>Counter</h1><p>Count: {count}</p><form method="post" action="/counter"><input type="hidden" name="count" value="{count}"><button>+1</button></form></body></html>"#
    )
}

#[handler]
async fn hello() -> Text<&'static str> {
    Text::Html(HELLO)
}

#[handler]
async fn counter() -> Text<String> {
    Text::Html(page(0))
}

#[handler]
async fn add(req: &mut Request) -> Result<Text<String>, StatusError> {
    let count: u64 = req.form("count").await.ok_or_else(StatusError::bad_request)?;
    Ok(Text::Html(page(count + 1)))
}

#[tokio::main]
async fn main() {
    let router = Router::new().get(hello).push(Router::with_path("counter").get(counter).post(add));
    let port = std::env::var("PORT").unwrap_or("3000".into());
    let acceptor = TcpListener::new(format!("127.0.0.1:{port}")).bind().await;
    Server::new(acceptor).serve(router).await;
}
