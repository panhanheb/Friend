<script setup lang="ts">
/** Posts that keep loading. Leave out `author` for the home feed. */
const props = defineProps<{ author?: string }>()
const api = useApi()
const { data: posts, error, refresh } = await useAsyncData(`posts-${props.author ?? 'home'}`, () => api<Post[]>('posts', { query: { author: props.author } }), { deep: true })
const done = ref((posts.value?.length ?? 0) < 10)
const busy = ref(false)
const problem = ref('')
const update = (post: Post) => { posts.value = posts.value?.map(p => p.id === post.id ? post : p) }
const drop = (id: string) => { posts.value = posts.value?.filter(p => p.id !== id) }
async function more() {
  busy.value = true
  problem.value = ''
  try {
    const next = await api<Post[]>('posts', { query: { author: props.author, before: posts.value?.at(-1)?.at } })
    posts.value = [...posts.value ?? [], ...next]
    done.value = next.length < 10
  }
  catch (e) { problem.value = errorText(e) }
  busy.value = false
}
</script>

<template>
  <LoadProblem v-if="error" :error="error" @retry="refresh()" />
  <div v-else-if="posts?.length" class="feed">
    <PostCard v-for="post in posts" :key="post.id" :post="post" @update="update" @removed="drop(post.id)" />
    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
    <button v-if="!done" class="btn quiet" type="button" :disabled="busy" @click="more">Show more posts</button>
  </div>
  <slot v-else />
</template>
