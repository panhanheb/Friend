<script setup lang="ts">
useHead({ title: 'Profile' })
const { me } = usePally()
const heading = useTemplateRef('heading')
usePageFocus(heading)
</script>

<template>
  <div v-if="me" class="profile-page">
    <section class="profile-panel">
      <MapCover :id="me.id" />
      <div class="profile-body">
        <PersonPhoto :person="me" class="avatar ring" />
        <div class="profile-name"><h1 ref="heading" tabindex="-1">{{ me.name }}</h1></div>
        <div class="profile-actions">
          <NuxtLink class="btn primary" to="/create"><AppIcon name="add" />Create post</NuxtLink>
          <NuxtLink class="btn" to="/profile/edit"><AppIcon name="edit" />Edit profile</NuxtLink>
          <NuxtLink class="btn" to="/saved"><AppIcon name="bookmark" />Saved</NuxtLink>
          <NuxtLink class="btn" to="/settings"><AppIcon name="gear" />Settings</NuxtLink>
        </div>
      </div>
    </section>
    <div class="wrap profile-cols">
      <ProfileIntro :person="me" />
      <div>
        <h2 class="section-title">Your posts</h2>
        <PostList :author="me.id"><p class="panel muted">You haven’t posted yet.</p></PostList>
      </div>
    </div>
  </div>
</template>
