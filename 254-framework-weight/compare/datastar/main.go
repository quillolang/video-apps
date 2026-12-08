// The two pages with Datastar: the server keeps no state, the count is a signal on the page,
// and a click posts the signals to the server, which answers with the new value.
package main

import (
	"io"
	"log"
	"net/http"
	"os"

	"github.com/starfederation/datastar-go/datastar"
)

const hello = `<!doctype html>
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
`

const counter = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Counter</title>
<script type="module" src="/static/datastar.js"></script>
</head>
<body data-signals:count="0">
<h1>Counter</h1>
<p data-text="'Count: ' + $count">Count: 0</p>
<button data-on:click="@post('/counter/add')">+1</button>
</body>
</html>
`

type signals struct {
	Count int `json:"count"`
}

func add(w http.ResponseWriter, r *http.Request) {
	var s signals
	if err := datastar.ReadSignals(r, &s); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	s.Count++
	datastar.NewSSE(w, r).MarshalAndPatchSignals(s)
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) { io.WriteString(w, hello) })
	mux.HandleFunc("GET /counter", func(w http.ResponseWriter, r *http.Request) { io.WriteString(w, counter) })
	mux.HandleFunc("POST /counter/add", add)
	mux.Handle("GET /static/", http.StripPrefix("/static/", http.FileServer(http.Dir("static"))))
	log.Fatal(http.ListenAndServe("127.0.0.1:"+os.Getenv("PORT"), mux))
}
