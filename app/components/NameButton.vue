<script setup lang="ts">
import type { Person } from '~/utils/people'

defineProps<{ person: Person }>()
const { openModal } = useUi()
</script>

<template>
  <button class="name-btn" type="button" @click="openModal({ type: 'profile', person })">{{ person.name }}</button>
</template>
