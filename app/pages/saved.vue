<script setup lang="ts">
useHead({ title: 'Saved' })
const heading = useTemplateRef('heading')
const count = ref(0)
usePageFocus(heading, () => count.value)
const api = useApi()
const { remember, known } = usePally()
const { data, error, refresh } = await useAsyncData('saved', async () => {
  const saved = await api<{ people: Person[], posts: Post[] }>('saved')
  return { ids: remember(saved.people), posts: saved.posts }
}, { deep: true })
const people = computed(() => known(data.value?.ids).filter(p => p.saved))
const posts = computed(() => data.value?.posts.filter(p => p.saved) ?? [])
watchEffect(() => { count.value = people.value.length + posts.value.length })
function update(post: Post) {
  if (data.value) data.value.posts = data.value.posts.map(p => p.id === post.id ? post : p)
}
</script>

<template>
  <div class="wrap page">
    <h1 ref="heading" tabindex="-1">Saved</h1>
    <p class="lede">Only you can see what you save.</p>
    <LoadProblem v-if="error" :error="error" @retry="refresh()" />
    <EmptyState v-else-if="!people.length && !posts.length" title="Nothing saved yet" text="Select the bookmark on a person, or Save post in a post’s menu, to keep it here." />
    <template v-else>
      <template v-if="people.length"><h2 class="section-title">People</h2><ul class="grid"><ProfileCard v-for="p in people" :key="p.id" :person="p" /></ul></template>
      <template v-if="posts.length"><h2 class="section-title">Posts</h2><div class="feed"><PostCard v-for="p in posts" :key="p.id" :post="p" @update="update" @removed="refresh()" /></div></template>
    </template>
  </div>
</template>
