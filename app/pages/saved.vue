<script setup lang="ts">
useHead({ title: 'Saved' })
const { state, ready } = usePally()
const people = computed(() => state.value.saved.map(findPerson).filter(p => p !== undefined))
const heading = useTemplateRef('heading')
usePageFocus(heading, () => people.value.length)
</script>

<template>
  <div class="wrap page">
    <h1 ref="heading" tabindex="-1">Saved</h1>
    <template v-if="ready">
      <p class="lede">{{ people.length ? 'People you want to come back to.' : 'Bookmark a profile to keep it here.' }}</p>
      <ul v-if="people.length" class="grid"><ProfileCard v-for="p in people" :key="p.id" :person="p" /></ul>
      <EmptyState v-else title="No saved profiles" text="Select the bookmark on anyone’s card to save them for later." />
    </template>
  </div>
</template>
