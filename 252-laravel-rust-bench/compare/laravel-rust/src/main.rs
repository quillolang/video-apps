use std::hint::black_box;
use std::process::ExitCode;

use laravel::db;
use laravel::prelude::*;
use laravel::view::{View, view};
use serde::Serialize;

#[derive(Clone, Serialize)]
struct Fortune {
    id: i64,
    message: String,
}

#[derive(Serialize)]
struct Message {
    message: &'static str,
}

#[derive(Serialize)]
struct Total {
    total: i64,
}

const FORTUNES: &[(i64, &str)] = &[
    (1, "fortune: No such file or directory"),
    (2, "A computer scientist is someone who fixes things that aren't broken."),
    (3, "After enough decimal places, nobody gives a damn."),
    (4, "A bad random number generator: 1, 1, 1, 1, 1, 4.33e+67, 1, 1, 1"),
    (5, "A computer program does what you tell it to do, not what you want it to do."),
    (6, "Emacs is a nice operating system, but I prefer UNIX. — Tom Christaensen"),
    (7, "Any program that runs right is obsolete."),
    (8, "A list is only as strong as its weakest link. — Donald Knuth"),
    (9, "Feature: A bug with seniority."),
    (10, "Computers make very fast, very accurate mistakes."),
    (11, "<script>alert(\"This should not be displayed in a browser alert box.\");</script>"),
    (12, "フレームワークのベンチマーク"),
];

async fn text() -> &'static str {
    "Hello, World!"
}

async fn json_hello() -> Json<Message> {
    Json(Message {
        message: "Hello, World!",
    })
}

fn render_fortunes(mut rows: Vec<Fortune>) -> View {
    rows.push(Fortune {
        id: 0,
        message: "Additional fortune added at request time.".to_owned(),
    });
    rows.sort_by(|a, b| a.message.cmp(&b.message));
    view("fortunes", data! { fortunes => rows })
}

async fn fortunes() -> View {
    let rows = FORTUNES
        .iter()
        .map(|&(id, msg)| Fortune {
            id,
            message: msg.to_owned(),
        })
        .collect();
    render_fortunes(rows)
}

async fn db_fortunes() -> laravel::Result<View> {
    let rows = db::query!("SELECT id, message FROM fortune")
        .select()
        .await?;
    let mut list = Vec::with_capacity(rows.len() + 1);
    for row in rows {
        list.push(Fortune {
            id: row.try_get("id")?,
            message: row.try_get("message")?,
        });
    }
    Ok(render_fortunes(list))
}

fn work(n: i64) -> i64 {
    let mut total = 0_i64;
    for i in 0..n {
        total = (total + i * i) % 1_000_003;
    }
    total
}

async fn compute() -> Json<Total> {
    Json(Total {
        total: work(black_box(10_000)),
    })
}

fn register(route: &mut Router) {
    route.get("/text", text);
    route.get("/json", json_hello);
    route.get("/fortunes", fortunes);
    route.get("/db", db_fortunes);
    route.get("/compute", compute);
}

fn main() -> ExitCode {
    let app = Application::configure().with_routing(|routing, _| {
        if std::env::var("LARAVEL_GROUP").as_deref() == Ok("web") {
            routing.web(register);
        } else {
            routing.routes(register);
        }
    });

    if let Ok(workers) = std::env::var("WORKERS").and_then(|v| v.parse::<usize>().map_err(|_| std::env::VarError::NotPresent)) {
        let port = std::env::var("SERVER_PORT").unwrap_or_else(|_| "8000".into());
        let addr = format!("127.0.0.1:{port}");
        let rt = tokio::runtime::Builder::new_multi_thread()
            .worker_threads(workers)
            .enable_all()
            .build()
            .expect("tokio runtime");
        match rt.block_on(app.create().serve(addr)) {
            Ok(()) => ExitCode::SUCCESS,
            Err(e) => {
                eprintln!("{e}");
                ExitCode::FAILURE
            }
        }
    } else {
        app.run()
    }
}
