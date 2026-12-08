import { component$ } from "@builder.io/qwik";
import type { DocumentHead } from "@builder.io/qwik-city";

export default component$(() => {
  return (
    <>
      <h1>Hello, world</h1>
      <p>This page is plain text.</p>
    </>
  );
});

export const head: DocumentHead = {
  title: "Hello",
};
