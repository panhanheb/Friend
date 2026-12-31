<script setup lang="ts">
const props = defineProps<{ person: Person, openers: string[] }>()
const { drafts } = usePally()
const { focusDraft } = useUi()
/** Put the question in the message box, ready to edit. */
async function start(text: string) {
  drafts.value[props.person.id] = text
  focusDraft.value = true
  await navigateTo(`/messages/${props.person.id}`)
}
</script>

<template>
  <div class="openers" role="group" aria-label="Suggested questions">
    <button v-for="text in openers" :key="text" class="opener" type="button" @click="start(text)"><AppIcon name="spark" />{{ text }}</button>
  </div>
</template>
