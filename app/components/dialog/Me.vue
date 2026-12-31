<script setup lang="ts">
const { state, updateMe } = usePally()
const { closeModal } = useUi()
// Edit a copy, so Cancel leaves the saved profile alone.
const form = reactive({ ...state.value.me, interests: [...state.value.me.interests] })
const nameInput = useTemplateRef('nameInput')

function submit() {
  const name = form.name.trim()
  if (!name) {
    nameInput.value?.setCustomValidity('Enter a display name.')
    nameInput.value?.reportValidity()
    return
  }
  updateMe({ name, city: form.city, interests: INTERESTS.filter(i => form.interests.includes(i)) })
  closeModal()
}
</script>

<template>
  <form class="dlg" @submit.prevent="submit">
    <h2 id="dialog-title">Your profile</h2>
    <p>Your city and interests shape who gets recommended.</p>
    <label class="field">Display name
      <input ref="nameInput" v-model="form.name" name="name" maxlength="40" required autocomplete="off" @input="nameInput?.setCustomValidity('')">
    </label>
    <label class="field">Home city
      <select v-model="form.city" name="city"><option v-for="c in CITIES" :key="c">{{ c }}</option></select>
    </label>
    <fieldset>
      <legend>Interests</legend>
      <div class="chips">
        <label v-for="i in INTERESTS" :key="i" class="chip">
          <input v-model="form.interests" type="checkbox" :value="i"><InterestIcon :name="i" />{{ i }}
        </label>
      </div>
    </fieldset>
    <div class="dlg-actions">
      <button class="btn quiet" type="button" @click="closeModal">Cancel</button>
      <button class="btn primary" type="submit">Save profile</button>
    </div>
  </form>
</template>
