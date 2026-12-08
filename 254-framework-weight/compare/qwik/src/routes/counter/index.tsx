import { component$, useSignal } from "@builder.io/qwik";
import type { DocumentHead } from "@builder.io/qwik-city";

export default component$(() => {
  const count = useSignal(0);
  return (
    <>
      <h1>Counter</h1>
      <p>Count: {count.value}</p>
      <button onClick$={() => count.value++}>+1</button>
    </>
  );
});

export const head: DocumentHead = {
  title: "Counter",
};
