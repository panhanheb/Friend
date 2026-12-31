<script setup lang="ts">
import type { Person } from '~/utils/people'

defineProps<{ person: Person }>()
</script>

<template>
  <NuxtLink class="icon-btn chat-link" :to="`/messages/${person.id}`" :aria-label="`Message ${person.name}`"><AppIcon name="chat" /></NuxtLink>
</template>
