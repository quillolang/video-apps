package pages

import (
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/web"
)

func Hello(r *web.Request) *web.Response {
	head.Merge(r, head.Head{Title: "Hello", TitleTemplate: "%s"})

	return inertia.Render("Hello")
}

func Counter(r *web.Request) *web.Response {
	head.Merge(r, head.Head{Title: "Counter", TitleTemplate: "%s"})

	return inertia.Render("Counter")
}
