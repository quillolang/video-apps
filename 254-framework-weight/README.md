# How Much JavaScript Does Hello World Send? 35 Web Frameworks vs Quillo

The same two pages (a page of plain text, and a +1 counter) in Quillo 0.8.27 (app/main.qwe) and in 35 other web frameworks (compare/<side>/, each with a side.json that says how it builds and starts). compare/measure.mjs measures them all the same way: JavaScript sent, JavaScript off, memory, CPU under load. See compare/MEASURE.md.

Written for Quillo 0.8.27 (get it at https://quillolang.org). Run it with:

```sh
./run.sh --port 8095
# measure every side (after building each as its side.json says):
node compare/measure.mjs
```

## The comparison

The video compares this app with the same one in another framework. [`compare/`](compare) holds that project, made
from its own starter (install its packages to run it), and [`compare/MEASURE.md`](compare/MEASURE.md) every command
behind the numbers in the video, with what it printed, the date, the machine and the versions.
