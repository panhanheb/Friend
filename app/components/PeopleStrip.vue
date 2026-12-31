<script setup lang="ts">
/** People you may know: recommended members you aren't connected to yet. */
const api = useApi()
const { remember, known } = usePally()
const { data: ids } = await useAsyncData('suggested', async () => {
  const { people } = await api<{ people: Person[] }>('people', { query: { limit: 24 } })
  return remember(people.filter(p => !p.link && p.canRequest).slice(0, 10))
})
const people = computed(() => known(ids.value))
</script>

<template>
  <section v-if="people.length" class="strip" aria-labelledby="strip-title">
    <div class="side-head"><h2 id="strip-title">People you may know</h2><NuxtLink to="/discover">See all</NuxtLink></div>
    <ul class="strip-list" tabindex="0" aria-labelledby="strip-title"><ProfileCard v-for="p in people" :key="p.id" :person="p" /></ul>
  </section>
</template>
