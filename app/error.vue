<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)
useHead({ title: () => missing.value ? 'Page not found' : 'Something went wrong' })
</script>

<template>
  <main class="wrap page">
    <EmptyState
      :title="missing ? 'We can’t find that page' : 'Something went wrong'"
      :text="missing ? 'The link may be old, or the profile may not exist.' : 'Go back to Discover and try again.'"
    >
      <button class="btn primary" type="button" @click="clearError({ redirect: '/' })">Discover people</button>
    </EmptyState>
  </main>
</template>
