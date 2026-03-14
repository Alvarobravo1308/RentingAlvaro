<script setup>
import { ref } from 'vue'
import PageCard from '../components/PageCard.vue'
import MarcaForm from '../components/MarcaForm.vue'
import { createMarca } from '../services/api'

const formRef = ref(null)
const mensaje = ref('')
const cargando = ref(false)

async function altaMarca(data) {
  mensaje.value = ''
  cargando.value = true

  try {
    await createMarca(data)
    mensaje.value = 'Marca creada correctamente.'
    formRef.value?.resetForm()
  } catch (error) {
    mensaje.value = `No se pudo crear la marca: ${error.message}`
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <PageCard title="Nueva marca">
    <MarcaForm ref="formRef" @submit="altaMarca" />
    <p class="status" :class="{ ok: mensaje.includes('correctamente') }">{{ mensaje }}</p>
    <p v-if="cargando">Guardando...</p>
  </PageCard>
</template>