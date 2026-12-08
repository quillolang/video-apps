import { Title } from "@solidjs/meta";
import { createSignal } from "solid-js";

export default function Counter() {
  const [count, setCount] = createSignal(0);
  return (
    <>
      <Title>Counter</Title>
      <h1>Counter</h1>
      <p>Count: {count()}</p>
      <button onClick={() => setCount(count() + 1)}>+1</button>
    </>
  );
}
