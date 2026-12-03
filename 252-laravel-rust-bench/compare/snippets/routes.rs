async fn text() -> &'static str {
    "Hello, World!"
}

async fn json_hello() -> Json<Message> {
    Json(Message {
        message: "Hello, World!",
    })
}
