<script setup lang="ts">
/** Move and zoom a picture inside a circle. The circle shows exactly what will be saved. */
const props = defineProps<{ file: File }>()
const emit = defineEmits<{ problem: [string] }>()
const SIZE = 512
const canvas = useTemplateRef('canvas')
const zoom = ref(1)
let picture: ImageBitmap | undefined
let x = 0
let y = 0
let last: { x: number, y: number } | null = null

function draw() {
  const context = canvas.value?.getContext('2d')
  if (!context || !picture) return
  const scale = SIZE / Math.min(picture.width, picture.height) * zoom.value
  const w = picture.width * scale
  const h = picture.height * scale
  // Never let the picture leave a gap.
  x = Math.min(0, Math.max(SIZE - w, x))
  y = Math.min(0, Math.max(SIZE - h, y))
  context.fillStyle = '#fff'
  context.fillRect(0, 0, SIZE, SIZE)
  context.drawImage(picture, x, y, w, h)
}
function move(dx: number, dy: number) { x += dx; y += dy; draw() }
function drag(event: PointerEvent) {
  if (!last || !canvas.value) return
  const ratio = SIZE / canvas.value.clientWidth
  move((event.clientX - last.x) * ratio, (event.clientY - last.y) * ratio)
  last = { x: event.clientX, y: event.clientY }
}
function start(event: PointerEvent) {
  canvas.value?.setPointerCapture(event.pointerId)
  last = { x: event.clientX, y: event.clientY }
}
const KEYS: Record<string, [number, number]> = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }
function key(event: KeyboardEvent) {
  const step = KEYS[event.key]
  if (!step) return
  event.preventDefault()
  move(...step)
}
watch(zoom, (now, before) => {
  // Zoom around the middle of the circle.
  x = SIZE / 2 - (SIZE / 2 - x) * now / before
  y = SIZE / 2 - (SIZE / 2 - y) * now / before
  draw()
})
onMounted(() => watch(() => props.file, async (file) => {
  try {
    const next = await openPicture(file)
    picture?.close()
    picture = next
    zoom.value = 1
    const scale = SIZE / Math.min(next.width, next.height)
    x = (SIZE - next.width * scale) / 2
    y = (SIZE - next.height * scale) / 2
    draw()
  }
  catch (error) { emit('problem', (error as Error).message) }
}, { immediate: true }))
onBeforeUnmount(() => picture?.close())
defineExpose({ save: () => canvasBlob(canvas.value!) })
</script>

<template>
  <div class="cropper">
    <canvas ref="canvas" :width="SIZE" :height="SIZE" tabindex="0" role="img" aria-label="Preview of your photo. Drag, or use the arrow keys, to move it." @pointerdown="start" @pointermove="drag" @pointerup="last = null" @pointercancel="last = null" @keydown="key" />
    <label class="field">Zoom<input v-model.number="zoom" type="range" min="1" max="3" step="0.01"></label>
  </div>
</template>
