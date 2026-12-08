package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/pages"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", pages.Hello)
	route.Get("/counter", pages.Counter)

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
