use loco_rs::prelude::*;
use serde::Deserialize;

/// The page of plain text, at `/`.
#[debug_handler]
async fn index(ViewEngine(v): ViewEngine<TeraView>) -> Result<Response> {
    format::render().view(&v, "hello.html", data!({}))
}

/// The counter, at zero.
#[debug_handler]
async fn counter(ViewEngine(v): ViewEngine<TeraView>) -> Result<Response> {
    format::render().view(&v, "counter.html", data!({"count": 0}))
}

#[derive(Debug, Deserialize)]
struct CounterParams {
    count: i64,
}

/// The form's post: the page again, with the count one higher.
#[debug_handler]
async fn add(
    ViewEngine(v): ViewEngine<TeraView>,
    Form(params): Form<CounterParams>,
) -> Result<Response> {
    format::render().view(&v, "counter.html", data!({"count": params.count + 1}))
}

pub fn routes() -> Routes {
    Routes::new()
        .add("/", get(index))
        .add("/counter", get(counter))
        .add("/counter", post(add))
}
