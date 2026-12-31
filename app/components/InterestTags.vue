<script setup lang="ts">
import type { Interest } from '~/utils/icons'

defineProps<{ interests: Interest[] }>()
</script>

<template>
  <ul class="tags" aria-label="Interests">
    <li v-for="i in interests" :key="i" class="tag" :class="`t-${i}`"><InterestIcon :name="i" />{{ i }}</li>
  </ul>
</template>
