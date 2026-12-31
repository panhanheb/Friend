<script setup lang="ts">
import type { Person } from '~/utils/people'

const props = defineProps<{ person: Person }>()
// Show a different part of the map for each person.
const position = computed(() => {
  const index = PEOPLE.findIndex(p => p.id === props.person.id)
  return `${(index * 37) % 100}% ${(index * 61) % 100}%`
})
</script>

<template>
  <div class="map-cover" :style="{ backgroundPosition: position }" />
</template>
