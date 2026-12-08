// The two pages in Tide: / is plain text, /counter is a form that posts its count.
use serde::Deserialize;
use tide::{Request, Response, http::mime};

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

fn html(body: impl Into<String>) -> tide::Result {
    Ok(Response::builder(200).body(body.into()).content_type(mime::HTML).build())
}

async fn hello(_req: Request<()>) -> tide::Result {
    html(HELLO)
}

async fn counter(_req: Request<()>) -> tide::Result {
    html(page(0))
}

async fn add(mut req: Request<()>) -> tide::Result {
    let c: Count = req.body_form().await?;
    html(page(c.count + 1))
}

#[async_std::main]
async fn main() -> tide::Result<()> {
    let mut app = tide::new();
    app.at("/").get(hello);
    app.at("/counter").get(counter).post(add);
    let port = std::env::var("PORT").unwrap_or("3000".into());
    app.listen(format!("127.0.0.1:{port}")).await?;
    Ok(())
}
