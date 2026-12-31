<script setup lang="ts">
import type { Person } from '~/utils/people'

defineProps<{ person: Person }>()
const { ready } = usePally()
</script>

<template>
  <li class="card" :data-id="person.id">
    <MapCover :person="person" />
    <div class="card-body">
      <PersonPhoto :person="person" class="avatar ring" />
      <h3 class="name-row"><NameButton :person="person" /><OnlineDot :person="person" /></h3>
      <p class="loc"><AppIcon name="pin" />{{ person.city }}</p>
      <InterestTags :interests="person.interests" />
      <!-- Hidden until local storage is read, so a stale status never flashes. -->
      <div class="card-actions" :class="{ waiting: !ready }"><FriendButton :person="person" /><ChatLink :person="person" /></div>
    </div>
    <SaveButton :person="person" :class="{ waiting: !ready }" />
  </li>
</template>
