<script setup lang="ts">
import type { Person } from '~/utils/people'

defineProps<{ person: Person }>()
</script>

<template>
  <img :src="`/portraits/${person.id}.svg`" alt="" width="240" height="200">
</template>
