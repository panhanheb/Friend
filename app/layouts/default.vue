<script setup lang="ts">
const { load, onStorage } = usePally()
const { closeModal, openModal, toastText, toastShown } = useUi()
const main = useTemplateRef('main')
const route = useRoute()

watch(() => route.path, closeModal)
// Local storage only exists in the browser, so read it after hydration.
onMounted(() => {
  load()
  window.addEventListener('storage', onStorage)
})
onBeforeUnmount(() => window.removeEventListener('storage', onStorage))
</script>

<template>
  <a class="skip" href="#main" @click.prevent="main?.focus()">Skip to content</a>
  <AppHeader />
  <main id="main" ref="main" tabindex="-1">
    <slot />
  </main>
  <footer class="footer">
    <div class="wrap footer-in">
      <p><strong>Interactive prototype.</strong> Profiles are fictional. Everything you do stays in this browser. Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>.</p>
      <button id="reset" class="btn text" type="button" @click="openModal({ type: 'reset' })">Reset demo</button>
    </div>
  </footer>
  <AppDialog />
  <div class="toast" :class="{ show: toastShown }" role="status">{{ toastText }}</div>
</template>
