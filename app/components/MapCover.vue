<script setup lang="ts">
const props = defineProps<{ id: string }>()
// Show a different part of the map for each person.
const position = computed(() => {
  const n = [...props.id].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 9973, 7)
  return `${n % 100}% ${Math.floor(n / 100)}%`
})
</script>

<template>
  <div class="map-cover" :style="{ backgroundPosition: position }" />
</template>
