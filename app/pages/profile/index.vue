<script setup lang="ts">
useHead({ title: 'Profile' })
const { me } = usePally()
const heading = useTemplateRef('heading')
usePageFocus(heading)
</script>

<template>
  <div v-if="me" class="wrap page feed-page">
    <section class="profile-panel">
      <MapCover :id="me.id" />
      <div class="profile-body">
        <PersonPhoto :person="me" class="avatar ring" />
        <h1 ref="heading" tabindex="-1">{{ me.name }}</h1>
        <p v-if="me.city" class="loc"><AppIcon name="pin" />{{ me.city }}</p>
        <p v-if="me.bio" class="bio">{{ me.bio }}</p>
        <InterestTags v-if="me.interests.length" :interests="me.interests" />
        <div class="dlg-actions">
          <NuxtLink class="btn" to="/profile/edit">Edit profile</NuxtLink>
          <NuxtLink class="btn" to="/saved"><AppIcon name="bookmark" />Saved</NuxtLink>
          <NuxtLink class="btn" to="/settings">Settings</NuxtLink>
        </div>
      </div>
    </section>
    <div class="page-head"><h2 class="section-title">Your posts</h2><NuxtLink class="btn primary" to="/create"><AppIcon name="image" />Create post</NuxtLink></div>
    <PostList :author="me.id"><p class="muted blank-line">You haven’t posted yet.</p></PostList>
  </div>
</template>
