<script setup>
import { computed, reactive } from 'vue'

const props = defineProps({
  marcas: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['submit'])

const form = reactive({
  idMarca: '',
  modelo: '',
  extraPorModelo: ''
})

const tieneMarcas = computed(() => props.marcas.length > 0)

function enviarFormulario() {
  emit('submit', {
    idMarca: form.idMarca,
    modelo: form.modelo,
    extraPorModelo: form.extraPorModelo === '' ? 0 : Number(form.extraPorModelo)
  })
}

function resetForm() {
  form.idMarca = ''
  form.modelo = ''
  form.extraPorModelo = ''
}

defineExpose({ resetForm })
</script>

<template>
  <form class="form-grid" @submit.prevent="enviarFormulario">
    <label>
      Marca
      <select v-model="form.idMarca" required :disabled="!tieneMarcas">
        <option disabled value="">Selecciona una marca</option>
        <option v-for="marca in marcas" :key="marca.id" :value="marca.id">
          {{ marca.nombre }}
        </option>
      </select>
    </label>

    <label>
      Nombre del modelo
      <input v-model.trim="form.modelo" type="text" required />
    </label>

    <label>
      Extra por modelo (opcional)
      <input v-model.number="form.extraPorModelo" type="number" min="0" step="1" />
    </label>

    <button type="submit" :disabled="!tieneMarcas">Guardar modelo</button>
  </form>
</template>