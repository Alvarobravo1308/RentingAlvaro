<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import PageCard from '../components/PageCard.vue'
import VehiculoForm from '../components/VehiculoForm.vue'
import { createVehiculo, getMarcas, getModelos } from '../services/api'

const route = useRoute()
const marcas = ref([])
const modelos = ref([])
const mensaje = ref('')
const cargando = ref(false)
const formRef = ref(null)

const initialMarcaId = computed(() => String(route.query.marca || ''))
const initialModeloId = computed(() => String(route.query.modelo || ''))
const lockSelection = computed(() => Boolean(initialMarcaId.value && initialModeloId.value))

async function cargarDatos() {
  try {
    const [marcasData, modelosData] = await Promise.all([getMarcas(), getModelos()])
    marcas.value = marcasData
    modelos.value = modelosData
  } catch (error) {
    mensaje.value = `No se pudieron cargar los datos: ${error.message}`
  }
}

async function altaVehiculo(payload) {
  cargando.value = true
  mensaje.value = ''
  try {
    await createVehiculo(payload)
    formRef.value?.resetForm()
    mensaje.value = 'Vehiculo creado correctamente.'
  } catch (error) {
    mensaje.value = `No se pudo crear el vehiculo: ${error.message}`
  } finally {
    cargando.value = false
  }
}

onMounted(cargarDatos)
</script>

<template>
  <PageCard title="Nuevo Vehiculo">
    <VehiculoForm
      ref="formRef"
      :marcas="marcas"
      :modelos="modelos"
      :initial-marca-id="initialMarcaId"
      :initial-modelo-id="initialModeloId"
      :lock-selection="lockSelection"
      @submit="altaVehiculo"
    />

    <p class="status" :class="{ ok: mensaje.includes('correctamente') }">{{ mensaje }}</p>
    <p v-if="cargando">Guardando...</p>
  </PageCard>
</template>