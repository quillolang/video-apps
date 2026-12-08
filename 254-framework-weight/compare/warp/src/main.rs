// The two pages in warp: / is plain text, /counter is a form that posts its count.
use serde::Deserialize;
use warp::Filter;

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

#[tokio::main]
async fn main() {
    let hello = warp::path::end().and(warp::get()).map(|| warp::reply::html(HELLO));
    let counter = warp::path!("counter").and(warp::get()).map(|| warp::reply::html(page(0)));
    let add = warp::path!("counter")
        .and(warp::post())
        .and(warp::body::form())
        .map(|c: Count| warp::reply::html(page(c.count + 1)));
    let port: u16 = std::env::var("PORT").unwrap_or("3000".into()).parse().unwrap();
    warp::serve(hello.or(counter).or(add)).run(([127, 0, 0, 1], port)).await;
}
