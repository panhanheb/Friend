<script setup lang="ts">
import type { ControlIcon } from '~/utils/icons'

const route = useRoute()
const { state, ready, incoming, unreadTotal } = usePally()
const { openModal } = useUi()

const items = computed(() => {
  const list: { to: string, label: string, icon: ControlIcon, count: number, unit: string }[] = [
    { to: '/', label: 'Discover', icon: 'compass', count: 0, unit: '' },
    { to: '/friends', label: 'Friends', icon: 'users', count: incoming.value.length, unit: 'requests' },
    { to: '/messages', label: 'Messages', icon: 'chat', count: unreadTotal.value, unit: 'unread' },
    { to: '/saved', label: 'Saved', icon: 'bookmark', count: 0, unit: '' },
  ]
  return list
})
const total = computed(() => ready.value ? incoming.value.length + unreadTotal.value : 0)
const initial = computed(() => ([...state.value.me.name][0] ?? '').toUpperCase())
const isActive = (to: string) => to === '/' ? route.path === '/' : route.path === to || route.path.startsWith(`${to}/`)
</script>

<template>
  <header class="header">
    <div class="wrap header-in">
      <NuxtLink class="logo" to="/" aria-label="Pally home"><img src="/logo.svg" alt="" width="36" height="36">Pally</NuxtLink>
      <nav class="nav" aria-label="Main">
        <NuxtLink v-for="item in items" :key="item.to" :to="item.to" :aria-current="isActive(item.to) ? 'page' : undefined">
          <AppIcon :name="item.icon" /><span>{{ item.label }}</span>
          <span v-if="ready && item.count" class="badge">{{ item.count }}<span class="sr"> {{ item.unit }}</span></span>
        </NuxtLink>
      </nav>
      <div class="header-actions">
        <button id="bell" class="icon-btn" type="button" :aria-label="total ? `Notifications, ${total} new` : 'Notifications'" @click="openModal({ type: 'notifications' })">
          <AppIcon name="bell" /><span v-if="total" class="badge" aria-hidden="true">{{ total }}</span>
        </button>
        <button class="me" type="button" aria-label="Edit your profile" @click="openModal({ type: 'me' })">{{ ready ? initial : '' }}</button>
      </div>
    </div>
  </header>
</template>
