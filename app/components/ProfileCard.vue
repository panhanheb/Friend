<script setup lang="ts">
defineProps<{ person: Person }>()
</script>

<template>
  <li class="card" :data-id="person.id">
    <MapCover :id="person.id" />
    <div class="card-body">
      <PersonPhoto :person="person" class="avatar ring" />
      <h3 class="name-row"><NuxtLink class="name-btn" :to="`/people/${person.id}`">{{ person.name }}</NuxtLink><OnlineDot :person="person" /></h3>
      <p v-if="person.city" class="loc"><AppIcon name="pin" />{{ person.city }}</p>
      <InterestTags :interests="person.interests" />
      <div class="card-actions">
        <FriendButton :person="person" />
        <NuxtLink v-if="person.link === 'friend'" class="icon-btn chat-link" :to="`/messages/${person.id}`" :aria-label="`Message ${person.name}`"><AppIcon name="chat" /></NuxtLink>
      </div>
    </div>
    <SaveButton :person="person" />
  </li>
</template>
