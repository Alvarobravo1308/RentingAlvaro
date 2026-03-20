<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import PageCard from '../components/PageCard.vue'
import VehiculoForm from '../components/VehiculoForm.vue'
import {
  createVehiculo,
  getClientes,
  getMarcas,
  getModelos,
  getVehiculos
} from '../services/api'

const marcas = ref([])
const modelos = ref([])
const vehiculos = ref([])
const clientes = ref([])
const marcaSeleccionada = ref('')
const modeloSeleccionado = ref('')
const mostrarFormulario = ref(false)
const cargando = ref(false)
const mensaje = ref('')
const formRef = ref(null)

const modelosFiltrados = computed(() => {
  if (!marcaSeleccionada.value) {
    return []
  }
  return modelos.value.filter((modelo) => String(modelo.idMarca) === String(marcaSeleccionada.value))
})

const vehiculosFiltrados = computed(() => {
  if (!marcaSeleccionada.value) {
    return vehiculos.value
  }

  const idsModelosMarca = modelosFiltrados.value.map((modelo) => String(modelo.id))
  if (!modeloSeleccionado.value) {
    return vehiculos.value.filter((vehiculo) => idsModelosMarca.includes(String(vehiculo.idModelo)))
  }

  return vehiculos.value.filter(
    (vehiculo) => String(vehiculo.idModelo) === String(modeloSeleccionado.value)
  )
})

const fichasVehiculo = computed(() => {
  return vehiculosFiltrados.value.map((vehiculo) => {
    const modelo = modelos.value.find((item) => String(item.id) === String(vehiculo.idModelo))
    const marca = marcas.value.find((item) => String(item.id) === String(modelo?.idMarca || ''))
    const clientesVehiculo = clientes.value.filter((cliente) => {
      const alquileres = Array.isArray(cliente.alquileres) ? cliente.alquileres : []
      return alquileres.some((alquiler) => String(alquiler.idVehiculo) === String(vehiculo.id))
    })

    return {
      ...vehiculo,
      marcaNombre: marca?.nombre || 'Marca desconocida',
      modeloNombre: modelo?.modelo || 'Modelo desconocido',
      clientesVehiculo
    }
  })
})

async function cargarDatos() {
  cargando.value = true
  mensaje.value = ''
  try {
    const [marcasData, modelosData, vehiculosData, clientesData] = await Promise.all([
      getMarcas(),
      getModelos(),
      getVehiculos(),
      getClientes()
    ])
    marcas.value = marcasData
    modelos.value = modelosData
    vehiculos.value = vehiculosData
    clientes.value = clientesData
  } catch (error) {
    mensaje.value = `No se pudieron cargar los datos: ${error.message}`
  } finally {
    cargando.value = false
  }
}

function onMarcaChange() {
  if (!modelosFiltrados.value.some((modelo) => String(modelo.id) === String(modeloSeleccionado.value))) {
    modeloSeleccionado.value = ''
  }
}

async function altaVehiculo(payload) {
  try {
    mensaje.value = ''
    await createVehiculo(payload)
    await cargarDatos()
    formRef.value?.resetForm()
    mensaje.value = 'Vehiculo creado correctamente.'
  } catch (error) {
    mensaje.value = `No se pudo crear el vehiculo: ${error.message}`
  }
}

onMounted(cargarDatos)
</script>

<template>
  <PageCard title="Vehiculos">
    <div class="filters-row">
      <label>
        Marca
        <select v-model="marcaSeleccionada" @change="onMarcaChange">
          <option value="">Todas</option>
          <option v-for="marca in marcas" :key="marca.id" :value="marca.id">{{ marca.nombre }}</option>
        </select>
      </label>

      <label>
        Modelo
        <select v-model="modeloSeleccionado" :disabled="!marcaSeleccionada">
          <option value="">Todos</option>
          <option v-for="modelo in modelosFiltrados" :key="modelo.id" :value="modelo.id">
            {{ modelo.modelo }}
          </option>
        </select>
      </label>
    </div>

    <p v-if="cargando">Cargando...</p>
    <p v-if="mensaje" class="status" :class="{ ok: mensaje.includes('correctamente') }">{{ mensaje }}</p>

    <ul class="list-reset vehiculos-list" v-if="!cargando && fichasVehiculo.length">
      <li v-for="vehiculo in fichasVehiculo" :key="vehiculo.id" class="vehiculo-card">
        <strong>{{ vehiculo.marcaNombre }} {{ vehiculo.modeloNombre }}</strong>
        <span>{{ Number(vehiculo.precioDia) }} EUR/dia</span>
        <small>Puertas: {{ vehiculo.puertas }} | Silla infantil: {{ vehiculo.sillaInfantil ? 'Si' : 'No' }}</small>
        <p>Clientes que lo han alquilado:</p>
        <ul class="list-reset client-mini-list" v-if="vehiculo.clientesVehiculo.length">
          <li v-for="cliente in vehiculo.clientesVehiculo" :key="cliente.id">
            {{ cliente.nombre }} ({{ cliente.dni }})
          </li>
        </ul>
        <p v-else>No hay alquileres registrados para este vehiculo.</p>
      </li>
    </ul>
    <p v-else-if="!cargando">No hay vehiculos para el filtro seleccionado.</p>

    <div class="actions-row">
      <button type="button" @click="mostrarFormulario = !mostrarFormulario">
        {{ mostrarFormulario ? 'Ocultar Nuevo Vehiculo' : 'Nuevo Vehiculo' }}
      </button>

      <RouterLink
        class="link-button"
        :to="{
          path: '/nuevo-vehiculo',
          query: {
            marca: marcaSeleccionada || undefined,
            modelo: modeloSeleccionado || undefined
          }
        }"
      >
        Ir a vista Nuevo Vehiculo
      </RouterLink>
    </div>

    <div v-if="mostrarFormulario" class="inline-block">
      <h3>Alta de nuevo vehiculo</h3>
      <VehiculoForm
        ref="formRef"
        :marcas="marcas"
        :modelos="modelos"
        :initial-marca-id="marcaSeleccionada"
        :initial-modelo-id="modeloSeleccionado"
        @submit="altaVehiculo"
      />
    </div>
  </PageCard>
</template>