<script setup lang="ts">
const props = defineProps<{ post: Post }>()
const api = useApi()
const numbers = ref<{ views: number, reached: number } | null>(null)
const problem = ref('')
onMounted(async () => {
  try { numbers.value = await api(`posts/${props.post.id}/insights`) }
  catch (error) { problem.value = errorText(error) }
})
</script>

<template>
  <div class="dlg">
    <h2 id="dialog-title">Post insights</h2>
    <p v-if="problem" role="alert">{{ problem }}</p>
    <dl v-else class="insights">
      <div><dt>People reached</dt><dd id="reached">{{ numbers?.reached ?? '–' }}</dd></div>
      <div><dt>Views</dt><dd id="views">{{ numbers?.views ?? '–' }}</dd></div>
      <div><dt>Reactions</dt><dd>{{ Object.values(post.reactions).reduce((a, b) => a + b, 0) }}</dd></div>
      <div><dt>Comments</dt><dd>{{ post.comments }}</dd></div>
    </dl>
    <p>People reached counts each member once. Your own views aren’t included, and only you can see this.</p>
  </div>
</template>
