<script setup lang="ts">
import type { ControlIcon } from '~/utils/icons'

defineProps<{ name: ControlIcon }>()
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- constant markup from utils/icons.ts -->
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" v-html="CONTROL_ICONS[name]" />
</template>
