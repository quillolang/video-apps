import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => {
  return c.html(
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <title>Hello</title>
      </head>
      <body>
        <h1>Hello, world</h1>
        <p>This page is plain text.</p>
      </body>
    </html>
  );
});

app.get("/counter", (c) => {
  return c.html(
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <title>Counter</title>
        {import.meta.env.PROD ? (
          <script type="module" src="/static/client.js" />
        ) : (
          <script type="module" src="/src/client.tsx" />
        )}
      </head>
      <body>
        <h1>Counter</h1>
        <div id="root" />
      </body>
    </html>
  );
});

export default app;
