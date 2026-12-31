<script setup lang="ts">
/** Email address, or country code and phone number. The model is ready to send. */
const kind = defineModel<ContactKind>('kind', { required: true })
const contact = defineModel<string>('contact', { required: true })
const props = defineProps<{ fixed?: boolean, legend?: string }>()
const email = ref(kind.value === 'email' ? contact.value : '')
const known = kind.value === 'phone' ? [...COUNTRIES].sort((a, b) => b[0].length - a[0].length).find(([code]) => contact.value.startsWith(`+${code}`))?.[0] : undefined
const code = ref<string>(known ?? '855')
const number = ref(known ? contact.value.slice(known.length + 1) : '')
watchEffect(() => {
  // People often type the leading 0 used for calls inside the country.
  contact.value = kind.value === 'email' ? email.value.trim() : `+${code.value}${number.value.replace(/\D/g, '').replace(/^0+/, '')}`
})
</script>

<template>
  <fieldset v-if="!props.fixed">
    <legend>{{ legend ?? 'Contact method' }}</legend>
    <div class="segmented">
      <label class="chip"><input v-model="kind" type="radio" name="kind" value="email">Email</label>
      <label class="chip"><input v-model="kind" type="radio" name="kind" value="phone">Phone</label>
    </div>
  </fieldset>
  <label v-if="kind === 'email'" class="field">Email address
    <input v-model="email" name="email" type="email" autocomplete="email" maxlength="200" required>
  </label>
  <div v-else class="phone-row">
    <label class="field">Country
      <select v-model="code" name="country" autocomplete="tel-country-code"><option v-for="[c, name] in COUNTRIES" :key="c" :value="c">{{ name }} (+{{ c }})</option></select>
    </label>
    <label class="field">Phone number
      <input v-model="number" name="phone" type="tel" autocomplete="tel-national" maxlength="20" required>
    </label>
  </div>
</template>
