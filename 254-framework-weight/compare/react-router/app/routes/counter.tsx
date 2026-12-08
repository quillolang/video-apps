import { useState } from "react";
import type { Route } from "./+types/counter";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Counter" }];
}

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
    </div>
  );
}

export default function CounterPage() {
  return (
    <>
      <h1>Counter</h1>
      <Counter />
    </>
  );
}
