// Serves the built app, the folder given as the first argument (Trunk's dist): its files, and index.html for
// every other path, so that the router in the browser can show /counter.
use axum::Router;
use tower_http::services::{ServeDir, ServeFile};

#[tokio::main]
async fn main() {
    let dist = std::env::args().nth(1).unwrap_or("dist".into());
    let site = ServeDir::new(&dist).fallback(ServeFile::new(format!("{dist}/index.html")));
    let app = Router::new().fallback_service(site);
    let port = std::env::var("PORT").unwrap_or("3000".into());
    let listener = tokio::net::TcpListener::bind(format!("127.0.0.1:{port}")).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
