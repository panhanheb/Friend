<script setup lang="ts">
const { me } = usePally()
const heading = useTemplateRef('heading')
usePageFocus(heading)
</script>

<template>
  <div class="home">
    <HomeSide />
    <div class="home-feed">
      <h1 ref="heading" class="sr" tabindex="-1">Home</h1>
      <div v-if="me" class="post composer-card">
        <NuxtLink to="/profile" aria-label="Your profile"><PersonPhoto :person="me" class="avatar" /></NuxtLink>
        <NuxtLink class="composer-link" to="/create">Share a picture, {{ me.name.split(' ')[0] }}</NuxtLink>
        <NuxtLink class="act photo" to="/create"><AppIcon name="image" />Photo</NuxtLink>
      </div>
      <PostList>
        <div class="post">
          <EmptyState title="Your feed starts here" text="Posts from you and your friends show up on this page.">
            <div class="empty-actions">
              <NuxtLink class="btn primary" to="/discover">Find friends</NuxtLink>
              <NuxtLink class="btn quiet" to="/create">Create your first post</NuxtLink>
            </div>
          </EmptyState>
        </div>
        <template #between><PeopleStrip /></template>
      </PostList>
    </div>
    <HomeContacts />
  </div>
</template>
