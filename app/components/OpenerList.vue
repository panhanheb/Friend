<script setup lang="ts">
import type { Person } from '~/utils/people'

defineProps<{ person: Person, openers: string[] }>()
const startWith = useOpener()
</script>

<template>
  <div class="openers" role="group" aria-label="Suggested questions">
    <button v-for="text in openers" :key="text" class="opener" type="button" @click="startWith(person, text)"><AppIcon name="spark" />{{ text }}</button>
  </div>
</template>
