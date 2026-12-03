# Laravel Rust vs Quillo HTTP Benchmark: Axum, MiniJinja & SQLite Measured

HTTP benchmark comparing Quillo 0.8.22 (app/main.qwe) against Laravel for Rust 0.1.5 (compare/laravel-rust/) across /text, /json, /fortunes, /db, and /compute. See compare/MEASURE.md for every command and run.

Written for Quillo 0.8.22 (get it at https://quillolang.org). Run it with:

```sh
./run.sh --port 8095 --log off
# Laravel Rust:
cd compare/laravel-rust && cargo build --release
```

## The comparison

The video compares this app with the same one in another framework. [`compare/`](compare) holds that project, made
from its own starter (install its packages to run it), and [`compare/MEASURE.md`](compare/MEASURE.md) every command
behind the numbers in the video, with what it printed, the date, the machine and the versions.
