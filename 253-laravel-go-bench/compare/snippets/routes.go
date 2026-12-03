func textHandler(r *web.Request) *web.Response {
	return web.Text("Hello, World!")
}

func jsonHandler(r *web.Request) *web.Response {
	return web.JSON(map[string]string{"message": "Hello, World!"})
}
