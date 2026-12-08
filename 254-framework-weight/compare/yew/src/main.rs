use yew::prelude::*;
use yew_router::prelude::*;

#[derive(Clone, Routable, PartialEq)]
enum Route {
    #[at("/")]
    Home,
    #[at("/counter")]
    Counter,
}

/// The page of plain text.
#[component]
fn Home() -> Html {
    use_effect_with((), |_| gloo_utils::document().set_title("Hello"));

    html! {
        <>
            <h1>{ "Hello, world" }</h1>
            <p>{ "This page is plain text." }</p>
        </>
    }
}

/// The counter: a state, and a button that adds one to it.
#[component]
fn Counter() -> Html {
    use_effect_with((), |_| gloo_utils::document().set_title("Counter"));
    let count = use_state(|| 0);
    let onclick = {
        let count = count.clone();
        move |_| count.set(*count + 1)
    };

    html! {
        <>
            <h1>{ "Counter" }</h1>
            <p>{ "Count: " }{ *count }</p>
            <button {onclick}>{ "+1" }</button>
        </>
    }
}

fn switch(route: Route) -> Html {
    match route {
        Route::Home => html! { <Home /> },
        Route::Counter => html! { <Counter /> },
    }
}

#[component]
fn App() -> Html {
    html! {
        <BrowserRouter>
            <Switch<Route> render={switch} />
        </BrowserRouter>
    }
}

fn main() {
    yew::Renderer::<App>::new().render();
}
