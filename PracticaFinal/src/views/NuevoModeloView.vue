<script setup>
import { onMounted, ref } from 'vue'
import PageCard from '../components/PageCard.vue'
import ModeloForm from '../components/ModeloForm.vue'
import { createModelo, getMarcas } from '../services/api'

const marcas = ref([])
const formRef = ref(null)
const mensaje = ref('')
const cargando = ref(false)

async function cargarMarcas() {
  try {
    marcas.value = await getMarcas()
  } catch (error) {
    mensaje.value = `No se pudieron cargar las marcas: ${error.message}`
  }
}

async function altaModelo(data) {
  mensaje.value = ''
  cargando.value = true

  try {
    await createModelo(data)
    mensaje.value = 'Modelo creado correctamente.'
    formRef.value?.resetForm()
  } catch (error) {
    mensaje.value = `No se pudo crear el modelo: ${error.message}`
  } finally {
    cargando.value = false
  }
}

onMounted(cargarMarcas)
</script>

<template>
  <PageCard title="Nuevo Modelo">
    <ModeloForm ref="formRef" :marcas="marcas" @submit="altaModelo" />
    <p v-if="!marcas.length" class="status">No hay marcas disponibles. Crea una marca primero.</p>
    <p class="status" :class="{ ok: mensaje.includes('correctamente') }">{{ mensaje }}</p>
    <p v-if="cargando">Guardando...</p>
  </PageCard>
</template>