// The two pages with Go's standard library: net/http and html/template.
package main

import (
	"html/template"
	"log"
	"net/http"
	"os"
	"strconv"
)

var pages = template.Must(template.New("pages").Parse(`
{{define "hello"}}<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Hello</title>
</head>
<body>
<h1>Hello, world</h1>
<p>This page is plain text.</p>
</body>
</html>
{{end}}
{{define "counter"}}<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Counter</title>
</head>
<body>
<h1>Counter</h1>
<p>Count: {{.}}</p>
<form method="post" action="/counter"><input type="hidden" name="count" value="{{.}}"><button>+1</button></form>
</body>
</html>
{{end}}`))

func hello(w http.ResponseWriter, r *http.Request) {
	pages.ExecuteTemplate(w, "hello", nil)
}

func counter(w http.ResponseWriter, r *http.Request) {
	pages.ExecuteTemplate(w, "counter", 0)
}

func add(w http.ResponseWriter, r *http.Request) {
	count, _ := strconv.Atoi(r.FormValue("count"))
	pages.ExecuteTemplate(w, "counter", count+1)
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /{$}", hello)
	mux.HandleFunc("GET /counter", counter)
	mux.HandleFunc("POST /counter", add)
	log.Fatal(http.ListenAndServe("127.0.0.1:"+os.Getenv("PORT"), mux))
}
