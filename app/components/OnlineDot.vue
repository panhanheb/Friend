<script setup lang="ts">
defineProps<{ person: Person }>()
</script>

<template>
  <span v-if="person.online" class="dot" title="Online"><span class="sr">Online</span></span>
</template>
