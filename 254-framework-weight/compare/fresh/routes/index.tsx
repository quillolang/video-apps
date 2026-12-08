import { Head } from "fresh/runtime";
import { define } from "../utils.ts";

export default define.page(function Home() {
  return (
    <>
      <Head>
        <title>Hello</title>
      </Head>
      <h1>Hello, world</h1>
      <p>This page is plain text.</p>
    </>
  );
});
