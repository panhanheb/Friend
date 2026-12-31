<script setup lang="ts">
definePageMeta({ key: route => route.path })
useHead({ title: 'Post' })
const heading = useTemplateRef('heading')
usePageFocus(heading)
const id = String(useRoute().params.id)
const api = useApi()
const { data: post, error, refresh } = await useAsyncData(`post-${id}`, () => api<Post>(`posts/${id}`))
const gone = computed(() => error.value?.statusCode === 404)
</script>

<template>
  <div class="wrap page feed-page">
    <h1 ref="heading" tabindex="-1" :class="{ sr: post && !error }">{{ post && !error ? `Post by ${post.author.name}` : 'Post' }}</h1>
    <EmptyState v-if="gone" title="This post is unavailable" text="It may have been deleted, or its audience may have changed.">
      <NuxtLink class="btn primary" to="/">Go to Home</NuxtLink>
    </EmptyState>
    <LoadProblem v-else-if="error || !post" :error="error" @retry="refresh()" />
    <div v-else class="feed">
      <PostCard :post="post" detail @update="post = $event" @removed="navigateTo('/profile')" />
      <CommentList :post="post.id" @changed="refresh()" />
    </div>
  </div>
</template>
