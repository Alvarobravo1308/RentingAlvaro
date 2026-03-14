<script setup>
import { reactive } from 'vue'

const emit = defineEmits(['submit'])
const currentYear = new Date().getFullYear()

const form = reactive({
  nombre: '',
  anioFundacion: '',
  origen: ''
})

function enviarFormulario() {
  emit('submit', { ...form })
}

function resetForm() {
  form.nombre = ''
  form.anioFundacion = ''
  form.origen = ''
}

defineExpose({ resetForm })
</script>

<template>
  <form class="form-grid" @submit.prevent="enviarFormulario">
    <label>
      Nombre
      <input v-model.trim="form.nombre" type="text" required />
    </label>

    <label>
      Anio de fundacion
      <input
        v-model.number="form.anioFundacion"
        type="number"
        min="1800"
        :max="currentYear"
        required
      />
    </label>

    <label>
      Pais de origen
      <input v-model.trim="form.origen" type="text" required />
    </label>

    <button type="submit">Guardar marca</button>
  </form>
</template>