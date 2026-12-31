<script setup lang="ts">
/** Like button. Hover, press and hold, or use the Tab key to choose another reaction. */
const props = defineProps<{ mine: Reaction | null }>()
const emit = defineEmits<{ react: [Reaction | null] }>()
const main = useTemplateRef('main')
const root = useTemplateRef('root')
const held = ref(false) // opened by press and hold
const shut = ref(false) // just used, so stay closed until the pointer or focus leaves
let timer: ReturnType<typeof setTimeout> | undefined
let skipClick = false

function press(event: PointerEvent) {
  skipClick = false
  if (event.pointerType === 'mouse') return
  timer = setTimeout(() => { held.value = true; shut.value = false; skipClick = true }, 400)
}
const release = () => clearTimeout(timer)
function like() {
  if (skipClick) { skipClick = false; return }
  held.value = false
  emit('react', props.mine ? null : 'like')
}
function pick(kind: Reaction) {
  emit('react', props.mine === kind ? null : kind)
  main.value?.focus()
  held.value = false
  shut.value = true
}
const outside = (event: Event) => { if (!root.value?.contains(event.target as Node)) held.value = false }
onMounted(() => document.addEventListener('pointerdown', outside))
onBeforeUnmount(() => { release(); document.removeEventListener('pointerdown', outside) })
</script>

<template>
  <div ref="root" class="like" :class="{ held, shut }" @mouseleave="shut = false" @focusout="shut = false">
    <button ref="main" class="act like-btn" :class="mine && `is-${mine}`" type="button" :aria-pressed="Boolean(mine)" @pointerdown="press" @pointerup="release" @pointercancel="release" @contextmenu="held && $event.preventDefault()" @click="like">
      <span v-if="mine && mine !== 'like'" class="emoji" aria-hidden="true">{{ REACTION_INFO[mine].emoji }}</span><AppIcon v-else name="like" />{{ REACTION_INFO[mine ?? 'like'].label }}
    </button>
    <div class="reactions" role="group" aria-label="Reactions">
      <button v-for="kind in REACTIONS" :key="kind" class="react" type="button" :data-kind="kind" :aria-pressed="mine === kind" :aria-label="REACTION_INFO[kind].label" :title="REACTION_INFO[kind].label" @click="pick(kind)">
        <span aria-hidden="true">{{ REACTION_INFO[kind].emoji }}</span>
      </button>
    </div>
  </div>
</template>
