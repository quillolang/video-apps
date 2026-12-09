# Go net/http vs Quillo: Hello World Under Load (Memory, CPU, JavaScript Off)

The Quillo side of "Go net/http vs Quillo: Hello World Under Load (Memory, CPU, JavaScript Off)": two pages (a page of plain text, and a +1 counter) in one file, Quillo 0.8.27. The Go net/http side, the other 34 frameworks and the measuring script are in [254-framework-weight](../254-framework-weight) (compare/go, compare/measure.mjs, compare/MEASURE.md).

Written for Quillo 0.8.27. `run.sh` downloads that Quillo the first time:

```sh
./run.sh --watch
```

Then open http://127.0.0.1:8080.
