import { Head } from "fresh/runtime";
import { define } from "../utils.ts";
import Counter from "../islands/Counter.tsx";

export default define.page(function CounterPage() {
  return (
    <>
      <Head>
        <title>Counter</title>
      </Head>
      <h1>Counter</h1>
      <Counter />
    </>
  );
});
