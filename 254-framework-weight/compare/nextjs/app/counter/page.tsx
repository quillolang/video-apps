import type { Metadata } from "next";
import Counter from "./counter";

export const metadata: Metadata = { title: "Counter" };

export default function CounterPage() {
  return (
    <>
      <h1>Counter</h1>
      <Counter />
    </>
  );
}
