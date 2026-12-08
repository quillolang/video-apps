import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Hello" }];
}

export default function Home() {
  return (
    <>
      <h1>Hello, world</h1>
      <p>This page is plain text.</p>
    </>
  );
}
