<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import PageCard from '../components/PageCard.vue'
import {
  createCliente,
  deleteCliente,
  getClientes,
  getMarcas,
  getModelos,
  getVehiculos,
  updateCliente
} from '../services/api'

const clientes = ref([])
const vehiculos = ref([])
const modelos = ref([])
const marcas = ref([])
const clienteSeleccionadoId = ref('')
const mensaje = ref('')

const form = reactive({
  nombre: '',
  dni: ''
})

const clienteSeleccionado = computed(() => {
  return clientes.value.find((cliente) => String(cliente.id) === String(clienteSeleccionadoId.value)) || null
})

const alquileresCliente = computed(() => {
  const cliente = clienteSeleccionado.value
  if (!cliente) {
    return []
  }

  return (cliente.alquileres || []).map((alquiler, index) => {
    const vehiculo = vehiculos.value.find((item) => String(item.id) === String(alquiler.idVehiculo))
    const modelo = modelos.value.find((item) => String(item.id) === String(vehiculo?.idModelo || ''))
    const marca = marcas.value.find((item) => String(item.id) === String(modelo?.idMarca || ''))
    const extra = Number(modelo?.extraPorModelo || 0)
    const total = (Number(vehiculo?.precioDia || 0) + extra) * Number(alquiler.numDias || 0)

    return {
      id: `${alquiler.idVehiculo}-${index}`,
      marca: marca?.nombre || 'Marca desconocida',
      modelo: modelo?.modelo || 'Modelo desconocido',
      total
    }
  })
})

const altaHabilitada = computed(() => !clienteSeleccionado.value)
const modificarEliminarHabilitado = computed(() => Boolean(clienteSeleccionado.value))

function resetForm() {
  form.nombre = ''
  form.dni = ''
  clienteSeleccionadoId.value = ''
}

function seleccionarCliente(cliente) {
  clienteSeleccionadoId.value = String(cliente.id)
  form.nombre = cliente.nombre
  form.dni = cliente.dni
}

async function cargarDatos() {
  mensaje.value = ''
  try {
    const [clientesData, vehiculosData, modelosData, marcasData] = await Promise.all([
      getClientes(),
      getVehiculos(),
      getModelos(),
      getMarcas()
    ])
    clientes.value = clientesData
    vehiculos.value = vehiculosData
    modelos.value = modelosData
    marcas.value = marcasData
  } catch (error) {
    mensaje.value = `No se pudieron cargar los datos: ${error.message}`
  }
}

async function altaCliente() {
  try {
    mensaje.value = ''
    await createCliente({ nombre: form.nombre, dni: form.dni })
    await cargarDatos()
    resetForm()
    mensaje.value = 'Cliente creado correctamente.'
  } catch (error) {
    mensaje.value = `No se pudo crear el cliente: ${error.message}`
  }
}

async function modificarCliente() {
  if (!clienteSeleccionado.value) {
    return
  }

  try {
    mensaje.value = ''
    await updateCliente(clienteSeleccionado.value.id, {
      nombre: form.nombre,
      dni: form.dni
    })
    await cargarDatos()
    resetForm()
    mensaje.value = 'Cliente modificado correctamente.'
  } catch (error) {
    mensaje.value = `No se pudo modificar el cliente: ${error.message}`
  }
}

async function eliminarCliente() {
  if (!clienteSeleccionado.value) {
    return
  }

  try {
    mensaje.value = ''
    await deleteCliente(clienteSeleccionado.value.id)
    await cargarDatos()
    resetForm()
    mensaje.value = 'Cliente eliminado correctamente.'
  } catch (error) {
    mensaje.value = `No se pudo eliminar el cliente: ${error.message}`
  }
}

onMounted(cargarDatos)
</script>

<template>
  <PageCard title="Clientes">
    <div class="split-layout clients-layout">
      <div>
        <h3>Listado de clientes</h3>
        <ul class="list-reset">
          <li v-for="cliente in clientes" :key="cliente.id">
            <button class="list-button" @click="seleccionarCliente(cliente)">
              {{ cliente.nombre }} ({{ cliente.dni }})
            </button>
          </li>
        </ul>
      </div>

      <div>
        <h3>Historial de alquileres</h3>
        <div v-if="clienteSeleccionado">
          <ul class="list-reset" v-if="alquileresCliente.length">
            <li v-for="alquiler in alquileresCliente" :key="alquiler.id" class="stock-row">
              <span>{{ alquiler.marca }} {{ alquiler.modelo }}</span>
              <span>{{ alquiler.total }} EUR</span>
            </li>
          </ul>
          <p v-else>Este cliente no tiene alquileres registrados.</p>
        </div>
        <p v-else>Selecciona un cliente para ver su historial.</p>
      </div>
    </div>

    <form class="form-grid" @submit.prevent>
      <label>
        Nombre
        <input v-model.trim="form.nombre" type="text" required />
      </label>

      <label>
        DNI
        <input v-model.trim="form.dni" type="text" required />
      </label>

      <div class="actions-row">
        <button type="button" :disabled="!altaHabilitada" @click="altaCliente">Alta</button>
        <button type="button" :disabled="!modificarEliminarHabilitado" @click="modificarCliente">
          Modificar
        </button>
        <button type="button" :disabled="!modificarEliminarHabilitado" @click="eliminarCliente">
          Eliminar
        </button>
        <button type="button" @click="resetForm">Limpiar</button>
      </div>
    </form>

    <p class="status" :class="{ ok: mensaje.includes('correctamente') }">{{ mensaje }}</p>
  </PageCard>
</template>