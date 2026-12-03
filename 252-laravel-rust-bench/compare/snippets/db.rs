async fn db_fortunes() -> laravel::Result<View> {
    let rows = db::query!("SELECT id, message FROM fortune")
        .select()
        .await?;
    let mut list = Vec::with_capacity(rows.len() + 1);
    for row in rows {
        list.push(Fortune {
            id: row.try_get("id")?,
            message: row.try_get("message")?,
        });
    }
    Ok(render_fortunes(list))
}
