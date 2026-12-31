<script setup lang="ts">
defineProps<{ label: string }>()
const menu = useTemplateRef('menu')
function close(event: Event) {
  if (menu.value?.open && !(event.type === 'click' && menu.value.contains(event.target as Node))) menu.value.open = false
}
function escape(event: KeyboardEvent) {
  if (!menu.value?.open) return
  event.stopPropagation()
  menu.value.open = false
  menu.value.querySelector('summary')?.focus()
}
onMounted(() => document.addEventListener('click', close))
onBeforeUnmount(() => document.removeEventListener('click', close))
</script>

<template>
  <details ref="menu" class="menu" @keydown.esc="escape">
    <summary class="icon-btn" :aria-label="label"><slot name="trigger"><AppIcon name="more" /></slot></summary>
    <div class="menu-list" @click="menu!.open = false"><slot /></div>
  </details>
</template>
