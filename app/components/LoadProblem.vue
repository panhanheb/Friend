<script setup lang="ts">
defineProps<{ error: unknown }>()
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <EmptyState title="This didn’t load" :text="errorText(error)"><button class="btn primary" type="button" @click="emit('retry')">Try again</button></EmptyState>
</template>
