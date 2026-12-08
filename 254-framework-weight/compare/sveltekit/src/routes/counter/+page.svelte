<script lang="ts">
	let count = $state(0);
</script>

<svelte:head>
	<title>Counter</title>
</svelte:head>

<h1>Counter</h1>
<p>Count: {count}</p>
<button onclick={() => (count += 1)}>+1</button>
