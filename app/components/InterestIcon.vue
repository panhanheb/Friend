<script setup lang="ts">
import type { Interest } from '~/utils/icons'

defineProps<{ name: Interest }>()
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- constant markup from utils/icons.ts -->
  <svg class="interest-icon" viewBox="0 0 24 24" aria-hidden="true" v-html="INTEREST_ICONS[name]" />
</template>
