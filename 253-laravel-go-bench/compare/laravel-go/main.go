package main

import (
	"cmp"
	"embed"
	"io/fs"
	"slices"

	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/db/sqlite"
	"github.com/laravel/go-framework/middleware"
	"github.com/laravel/go-framework/routing"
	"github.com/laravel/go-framework/web"
)

//go:embed resources/views
var viewFiles embed.FS

var views, _ = fs.Sub(viewFiles, "resources/views")

type Fortune struct {
	ID      int64  `db:"id"`
	Message string `db:"message"`
}

var fortunesList = []Fortune{
	{1, "fortune: No such file or directory"},
	{2, "A computer scientist is someone who fixes things that aren't broken."},
	{3, "After enough decimal places, nobody gives a damn."},
	{4, "A bad random number generator: 1, 1, 1, 1, 1, 4.33e+67, 1, 1, 1"},
	{5, "A computer program does what you tell it to do, not what you want it to do."},
	{6, "Emacs is a nice operating system, but I prefer UNIX. — Tom Christaensen"},
	{7, "Any program that runs right is obsolete."},
	{8, "A list is only as strong as its weakest link. — Donald Knuth"},
	{9, "Feature: A bug with seniority."},
	{10, "Computers make very fast, very accurate mistakes."},
	{11, `<script>alert("This should not be displayed in a browser alert box.");</script>`},
	{12, "フレームワークのベンチマーク"},
}

func textHandler(r *web.Request) *web.Response {
	return web.Text("Hello, World!")
}

func jsonHandler(r *web.Request) *web.Response {
	return web.JSON(map[string]string{"message": "Hello, World!"})
}

func renderFortunes(rows []Fortune) *web.Response {
	all := make([]Fortune, len(rows)+1)
	copy(all, rows)
	all[len(rows)] = Fortune{0, "Additional fortune added at request time."}
	slices.SortFunc(all, func(a, b Fortune) int {
		return cmp.Compare(a.Message, b.Message)
	})
	return web.View("fortunes", all)
}

func fortunesHandler(r *web.Request) *web.Response {
	return renderFortunes(fortunesList)
}

func dbHandler(r *web.Request) *web.Response {
	var rows []Fortune
	if err := db.Select(r, &rows, "select id, message from fortune"); err != nil {
		return web.Fail(err)
	}
	return renderFortunes(rows)
}

func work(n int64) int64 {
	var total int64
	for i := range n {
		total = (total + i*i) % 1000003
	}
	return total
}

func computeHandler(r *web.Request) *web.Response {
	return web.JSON(map[string]int64{"total": work(10000)})
}

func routes(route *routing.Router, cfg *config.Config) {
	route.Get("/text", textHandler)
	route.Get("/json", jsonHandler)
	route.Get("/fortunes", fortunesHandler)
	route.Get("/db", dbHandler)
	route.Get("/compute", computeHandler)
}

func main() {
	laravel.Run(laravel.Options{
		Drivers: []db.Driver{sqlite.Driver},
		Views:   views,
		Routes: laravel.Routes{
			Web: routes,
		},
		Middleware: func(m *laravel.Middleware, cfg *config.Config) {
			m.Remove(middleware.EncryptCookies{})
			m.Remove(middleware.StartSession{})
			m.Remove(middleware.ValidateCSRFToken{})
		},
	})
}
