import reflex as rx


class State(rx.State):
    count: int = 0

    @rx.event
    def increment(self):
        self.count += 1


def index() -> rx.Component:
    return rx.fragment(
        rx.el.h1("Hello, world"),
        rx.el.p("This page is plain text."),
    )


def counter() -> rx.Component:
    return rx.fragment(
        rx.el.h1("Counter"),
        rx.el.p("Count: ", State.count),
        rx.el.button("+1", on_click=State.increment),
    )


app = rx.App()
app.add_page(index, route="/", title="Hello")
app.add_page(counter, route="/counter", title="Counter")
