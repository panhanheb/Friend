<script setup lang="ts">
const props = defineProps<{ person: { id: string, name: string, photo: string | null } }>()
const initial = computed(() => ([...props.person.name][0] ?? '?').toUpperCase())
</script>

<template>
  <img v-if="person.photo" :src="person.photo" alt="" width="240" height="240">
  <span v-else class="initial" aria-hidden="true">{{ initial }}</span>
</template>
