use laravel::head::Head;
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

pub fn routes(route: &mut Router) {
    route.inertia("/", "Hello").with_head(Head::new().exact_title("Hello"));
    route.inertia("/counter", "Counter").with_head(Head::new().exact_title("Counter"));

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
