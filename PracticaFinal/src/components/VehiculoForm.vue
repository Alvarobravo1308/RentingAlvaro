<script setup>
import { computed, reactive, watch } from 'vue'

const props = defineProps({
  marcas: {
    type: Array,
    required: true
  },
  modelos: {
    type: Array,
    required: true
  },
  initialMarcaId: {
    type: String,
    default: ''
  },
  initialModeloId: {
    type: String,
    default: ''
  },
  lockSelection: {
    type: Boolean,
    default: false
  },
  submitLabel: {
    type: String,
    default: 'Guardar vehiculo'
  }
})

const emit = defineEmits(['submit'])

const form = reactive({
  idMarca: props.initialMarcaId,
  idModelo: props.initialModeloId,
  precioDia: '',
  puertas: 5,
  sillaInfantil: false
})

watch(
  () => props.initialMarcaId,
  (value) => {
    if (value) {
      form.idMarca = value
    }
  }
)

watch(
  () => props.initialModeloId,
  (value) => {
    if (value) {
      form.idModelo = value
    }
  }
)

const modelosMarca = computed(() => {
  if (!form.idMarca) {
    return []
  }
  return props.modelos.filter((modelo) => String(modelo.idMarca) === String(form.idMarca))
})

watch(
  () => form.idMarca,
  () => {
    if (!modelosMarca.value.some((modelo) => String(modelo.id) === String(form.idModelo))) {
      form.idModelo = ''
    }
  }
)

function enviarFormulario() {
  emit('submit', {
    idModelo: form.idModelo,
    precioDia: Number(form.precioDia),
    puertas: Number(form.puertas),
    sillaInfantil: Boolean(form.sillaInfantil)
  })
}

function resetForm() {
  form.idMarca = props.initialMarcaId || ''
  form.idModelo = props.initialModeloId || ''
  form.precioDia = ''
  form.puertas = 5
  form.sillaInfantil = false
}

defineExpose({ resetForm })
</script>

<template>
  <form class="form-grid" @submit.prevent="enviarFormulario">
    <label>
      Marca
      <select v-model="form.idMarca" required :disabled="lockSelection">
        <option disabled value="">Selecciona una marca</option>
        <option v-for="marca in marcas" :key="marca.id" :value="marca.id">
          {{ marca.nombre }}
        </option>
      </select>
    </label>

    <label>
      Modelo
      <select v-model="form.idModelo" required :disabled="!form.idMarca || lockSelection">
        <option disabled value="">Selecciona un modelo</option>
        <option v-for="modelo in modelosMarca" :key="modelo.id" :value="modelo.id">
          {{ modelo.modelo }}
        </option>
      </select>
    </label>

    <label>
      Precio por dia
      <input v-model.number="form.precioDia" type="number" min="1" step="1" required />
    </label>

    <label>
      Numero de puertas
      <input v-model.number="form.puertas" type="number" min="2" max="7" step="1" required />
    </label>

    <label class="checkbox-field">
      <input v-model="form.sillaInfantil" type="checkbox" />
      Incluye silla infantil
    </label>

    <button type="submit">{{ submitLabel }}</button>
  </form>
</template>
