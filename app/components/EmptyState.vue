<script setup lang="ts">
defineProps<{ title: string, text: string }>()
</script>

<template>
  <div class="empty">
    <img src="/hero.svg" alt="" width="640" height="460">
    <h2>{{ title }}</h2>
    <p>{{ text }}</p>
    <slot><NuxtLink class="btn primary" to="/discover">Find friends</NuxtLink></slot>
  </div>
</template>
