<script setup lang="ts">
import type { Person } from '~/utils/people'

defineProps<{ person: Person }>()
const { isSaved, toggleSaved } = usePally()
</script>

<template>
  <button class="icon-btn save" type="button" :aria-pressed="isSaved(person.id)" :aria-label="`Save ${person.name}`" @click="toggleSaved(person)">
    <AppIcon name="bookmark" />
  </button>
</template>
