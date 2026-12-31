<script setup lang="ts">
defineProps<{ person: Person }>()
const { act } = usePally()
</script>

<template>
  <button class="icon-btn save" type="button" :aria-pressed="person.saved" :aria-label="`Save ${person.name}`" @click="act(person, person.saved ? 'unsave' : 'save')">
    <AppIcon name="bookmark" />
  </button>
</template>
