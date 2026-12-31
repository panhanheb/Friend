<script setup lang="ts">
import type { Person } from '~/utils/people'

defineProps<{ person: Person }>()
</script>

<template>
  <span v-if="person.online" class="dot" title="Online (simulated)"><span class="sr">Online</span></span>
</template>
