<script setup lang="ts">
defineProps<{ person: { city: string, bio: string, interests: Interest[] } }>()
</script>

<template>
  <section class="panel intro">
    <h2>Intro</h2>
    <p v-if="person.bio" class="bio">{{ person.bio }}</p>
    <p v-if="person.city" class="loc"><AppIcon name="pin" />Lives in <strong>{{ person.city }}</strong></p>
    <InterestTags v-if="person.interests.length" :interests="person.interests" />
    <p v-if="!person.bio && !person.city && !person.interests.length" class="muted">Nothing added yet.</p>
    <slot />
  </section>
</template>
