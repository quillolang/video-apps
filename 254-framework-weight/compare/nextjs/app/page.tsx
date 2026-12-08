import type { Metadata } from "next";

export const metadata: Metadata = { title: "Hello" };

export default function Home() {
  return (
    <>
      <h1>Hello, world</h1>
      <p>This page is plain text.</p>
    </>
  );
}
