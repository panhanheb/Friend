<script setup lang="ts">
const { me } = usePally()
const LINKS: { to: string, label: string, icon: ControlIcon }[] = [
  { to: '/friends', label: 'Friends', icon: 'users' },
  { to: '/discover', label: 'Discover', icon: 'compass' },
  { to: '/messages', label: 'Messages', icon: 'chat' },
  { to: '/saved', label: 'Saved', icon: 'bookmark' },
  { to: '/settings', label: 'Settings', icon: 'gear' },
]
</script>

<template>
  <nav class="side side-left" aria-label="Shortcuts">
    <NuxtLink v-if="me" class="side-link" to="/profile"><PersonPhoto :person="me" class="avatar" />{{ me.name }}</NuxtLink>
    <NuxtLink v-for="l in LINKS" :key="l.to" class="side-link" :to="l.to"><span class="side-icon"><AppIcon :name="l.icon" /></span>{{ l.label }}</NuxtLink>
  </nav>
</template>
