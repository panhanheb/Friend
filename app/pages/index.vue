<script setup lang="ts">
const heading = useTemplateRef('heading')
usePageFocus(heading)
</script>

<template>
  <div class="wrap page feed-page">
    <div class="page-head"><h1 ref="heading" tabindex="-1">Home</h1><NuxtLink class="btn primary" to="/create"><AppIcon name="image" />Create post</NuxtLink></div>
    <PostList>
      <EmptyState title="Your feed starts here" text="Posts from you and your friends show up on this page.">
        <div class="empty-actions">
          <NuxtLink class="btn primary" to="/discover">Find friends</NuxtLink>
          <NuxtLink class="btn quiet" to="/create">Create your first post</NuxtLink>
        </div>
      </EmptyState>
    </PostList>
  </div>
</template>
