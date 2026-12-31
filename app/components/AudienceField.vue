<script setup lang="ts">
const model = defineModel<Audience>({ required: true })
defineProps<{ label?: string }>()
</script>

<template>
  <label class="field">{{ label ?? 'Who can see this?' }}
    <select v-model="model" name="audience"><option v-for="a in AUDIENCES" :key="a" :value="a">{{ AUDIENCE_INFO[a].label }}</option></select>
    <small>{{ AUDIENCE_INFO[model].text }}.</small>
  </label>
</template>
