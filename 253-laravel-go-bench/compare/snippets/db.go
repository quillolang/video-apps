func dbHandler(r *web.Request) *web.Response {
	var rows []Fortune
	if err := db.Select(r, &rows, "select id, message from fortune"); err != nil {
		return web.Fail(err)
	}
	return renderFortunes(rows)
}
