use leptos::prelude::*;
use leptos_meta::{provide_meta_context, MetaTags, Title};
use leptos_router::{
    components::{Route, Router, Routes},
    StaticSegment,
};

pub fn shell(options: LeptosOptions) -> impl IntoView {
    view! {
        <!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="utf-8"/>
                <meta name="viewport" content="width=device-width, initial-scale=1"/>
                <AutoReload options=options.clone() />
                <HydrationScripts options/>
                <MetaTags/>
            </head>
            <body>
                <App/>
            </body>
        </html>
    }
}

#[component]
pub fn App() -> impl IntoView {
    // Provides context that manages stylesheets, titles, meta tags, etc.
    provide_meta_context();

    view! {
        <Router>
            <Routes fallback=|| "Page not found.".into_view()>
                <Route path=StaticSegment("") view=HomePage/>
                <Route path=StaticSegment("counter") view=CounterPage/>
            </Routes>
        </Router>
    }
}

/// The page of plain text.
#[component]
fn HomePage() -> impl IntoView {
    view! {
        <Title text="Hello"/>
        <h1>"Hello, world"</h1>
        <p>"This page is plain text."</p>
    }
}

/// The counter: a signal, and a button that adds one to it.
#[component]
fn CounterPage() -> impl IntoView {
    let count = RwSignal::new(0);
    let on_click = move |_| *count.write() += 1;

    view! {
        <Title text="Counter"/>
        <h1>"Counter"</h1>
        <p>"Count: " {count}</p>
        <button on:click=on_click>"+1"</button>
    }
}
