<script setup lang="ts">
const props = defineProps<{ at: number }>()
// The server doesn't know the reader's time zone, so format in the browser only.
const text = ref('')
onMounted(() => {
  watch(() => props.at, (at) => {
    const date = new Date(at)
    const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    text.value = date.toDateString() === new Date().toDateString() ? time : `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${time}`
  }, { immediate: true })
})
</script>

<template><time :datetime="new Date(at).toISOString()">{{ text }}</time></template>
