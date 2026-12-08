use dioxus::prelude::*;

#[derive(Debug, Clone, Routable, PartialEq)]
#[rustfmt::skip]
enum Route {
    #[route("/")]
    Home {},
    #[route("/counter")]
    Counter {},
}

fn main() {
    dioxus::launch(App);
}

#[component]
fn App() -> Element {
    rsx! {
        Router::<Route> {}
    }
}

/// The page of plain text.
#[component]
fn Home() -> Element {
    rsx! {
        document::Title { "Hello" }
        h1 { "Hello, world" }
        p { "This page is plain text." }
    }
}

/// The counter: a signal, and a button that adds one to it.
#[component]
fn Counter() -> Element {
    let mut count = use_signal(|| 0);

    rsx! {
        document::Title { "Counter" }
        h1 { "Counter" }
        p { "Count: {count}" }
        button { onclick: move |_| count += 1, "+1" }
    }
}
