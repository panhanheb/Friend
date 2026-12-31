<script setup lang="ts">
const { me, refresh } = usePally()
const { closeModal, toastText, toastShown } = useUi()
const main = useTemplateRef('main')
const route = useRoute()
const member = computed(() => Boolean(me.value?.name))
useHead({ bodyAttrs: { class: () => member.value ? '' : 'guest' } })

watch(() => route.path, () => { closeModal(); refresh() })
watch(member, refresh)
// Keep the header counts current while the page is in view.
let timer: ReturnType<typeof setInterval> | undefined
const check = () => { if (!document.hidden) refresh() }
onMounted(() => {
  refresh()
  timer = setInterval(check, 20_000)
  document.addEventListener('visibilitychange', check)
})
onBeforeUnmount(() => {
  clearInterval(timer)
  document.removeEventListener('visibilitychange', check)
})
</script>

<template>
  <a class="skip" href="#main" @click.prevent="main?.focus()">Skip to content</a>
  <AppHeader />
  <main id="main" ref="main" tabindex="-1">
    <slot />
  </main>
  <footer class="footer">
    <div class="wrap footer-in">
      <p><strong>Pally.</strong> Find your people. Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>.</p>
      <NuxtLink v-if="member" to="/settings">Settings</NuxtLink>
    </div>
  </footer>
  <AppDialog />
  <div class="toast" :class="{ show: toastShown }" role="status">{{ toastText }}</div>
</template>
