<script setup lang="ts">
const { me } = usePally()
const LINKS: { to: string, label: string, icon: ControlIcon, tint: string }[] = [
  { to: '/friends', label: 'Friends', icon: 'users', tint: '#0a7cff' },
  { to: '/discover', label: 'Discover', icon: 'compass', tint: '#0f8a5f' },
  { to: '/messages', label: 'Messages', icon: 'chat', tint: '#8b3dff' },
  { to: '/saved', label: 'Saved', icon: 'bookmark', tint: '#c2268b' },
  { to: '/settings', label: 'Settings', icon: 'gear', tint: '#606770' },
]
</script>

<template>
  <nav class="side side-left" aria-label="Shortcuts">
    <NuxtLink v-if="me" class="side-link" to="/profile"><PersonPhoto :person="me" class="avatar" />{{ me.name }}</NuxtLink>
    <NuxtLink v-for="l in LINKS" :key="l.to" class="side-link" :to="l.to"><span class="side-icon" :style="{ background: l.tint }"><AppIcon :name="l.icon" /></span>{{ l.label }}</NuxtLink>
  </nav>
</template>
