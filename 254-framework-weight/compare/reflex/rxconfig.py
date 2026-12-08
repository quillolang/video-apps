import reflex as rx

config = rx.Config(
    app_name="pages",
    plugins=[
        rx.plugins.SitemapPlugin(),
        rx.plugins.RadixThemesPlugin(),
    ],
)
