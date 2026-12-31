<script setup lang="ts">
import type { Person } from '~/utils/people'

const props = defineProps<{ person: Person }>()
const { sharedInterests } = usePally()
const { closeModal } = useUi()
const both = computed(() => sharedInterests(props.person).join(' and ').toLowerCase())
</script>

<template>
  <MapCover :person="person" />
  <div class="dlg profile">
    <PersonPhoto :person="person" class="avatar ring" />
    <div class="name-row"><h2 id="dialog-title">{{ person.name }}</h2><OnlineDot :person="person" /></div>
    <p class="loc"><AppIcon name="pin" />{{ person.city }}</p>
    <p class="bio">{{ person.bio }}</p>
    <h3>Interests</h3>
    <InterestTags :interests="person.interests" />
    <p v-if="both" class="shared-note">You both like {{ both }}.</p>
    <h3>Break the ice</h3>
    <OpenerList :person="person" :openers="person.openers" />
    <div class="dlg-actions">
      <FriendButton :person="person" removable />
      <NuxtLink class="btn" :to="`/messages/${person.id}`" @click="closeModal"><AppIcon name="chat" />Message</NuxtLink>
      <SaveButton :person="person" />
    </div>
  </div>
</template>
