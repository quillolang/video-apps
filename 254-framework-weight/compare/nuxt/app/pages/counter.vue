<script setup lang="ts">
useHead({ title: 'Counter' })
const count = ref(0)
</script>

<template>
  <div>
    <h1>Counter</h1>
    <p>Count: {{ count }}</p>
    <button @click="count++">+1</button>
  </div>
</template>
