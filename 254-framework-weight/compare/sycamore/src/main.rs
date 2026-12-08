use sycamore::prelude::*;
use sycamore_router::{HistoryIntegration, Route, Router};

#[derive(Route, Clone)]
enum AppRoutes {
    #[to("/")]
    Home,
    #[to("/counter")]
    Counter,
    #[not_found]
    NotFound,
}

/// The page of plain text.
#[component]
fn Home() -> View {
    document().set_title("Hello");

    view! {
        h1 { "Hello, world" }
        p { "This page is plain text." }
    }
}

/// The counter: a signal, and a button that adds one to it.
#[component]
fn Counter() -> View {
    document().set_title("Counter");
    let mut count = create_signal(0);
    let increment = move |_| count += 1;

    view! {
        h1 { "Counter" }
        p { "Count: " (count) }
        button(on:click=increment) { "+1" }
    }
}

#[component]
fn App() -> View {
    view! {
        Router(
            integration=HistoryIntegration::new(),
            view=|route: ReadSignal<AppRoutes>| {
                view! {
                    (match route.get_clone() {
                        AppRoutes::Home => view! { Home {} },
                        AppRoutes::Counter => view! { Counter {} },
                        AppRoutes::NotFound => view! { "Page not found." },
                    })
                }
            }
        )
    }
}

fn main() {
    sycamore::render(App);
}
