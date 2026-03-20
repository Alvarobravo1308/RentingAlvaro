<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import PageCard from '../components/PageCard.vue'
import {
  getClientes,
  getMarcas,
  getModelos,
  getVehiculos,
  registrarAlquiler
} from '../services/api'

const marcas = ref([])
const modelos = ref([])
const vehiculos = ref([])
const clientes = ref([])
const marcaSeleccionada = ref('')
const modeloSeleccionado = ref('')
const mostrarFormulario = ref(false)
const mensaje = ref('')
const resumen = ref(null)

const formulario = reactive({
  idVehiculo: '',
  idCliente: '',
  numDias: '',
  fechaInic: ''
})

const modelosFiltrados = computed(() => {
  if (!marcaSeleccionada.value) {
    return []
  }
  return modelos.value.filter((modelo) => String(modelo.idMarca) === String(marcaSeleccionada.value))
})

const vehiculosFiltrados = computed(() => {
  return vehiculos.value.filter((vehiculo) => String(vehiculo.idModelo) === String(modeloSeleccionado.value))
})

const puedeBuscar = computed(() => Boolean(marcaSeleccionada.value && modeloSeleccionado.value))

async function cargarDatos() {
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
  }
}

function prepararAlquiler() {
  if (!puedeBuscar.value) {
    return
  }
  mostrarFormulario.value = true
  resumen.value = null
  formulario.idVehiculo = ''
  formulario.idCliente = ''
  formulario.numDias = ''
  formulario.fechaInic = ''
}

function onMarcaChange() {
  modeloSeleccionado.value = ''
  mostrarFormulario.value = false
}

async function alquilar() {
  try {
    mensaje.value = ''
    await registrarAlquiler({ ...formulario })
    await cargarDatos()

    const cliente = clientes.value.find((item) => String(item.id) === String(formulario.idCliente))
    const vehiculo = vehiculos.value.find((item) => String(item.id) === String(formulario.idVehiculo))
    const modelo = modelos.value.find((item) => String(item.id) === String(vehiculo?.idModelo || ''))
    const marca = marcas.value.find((item) => String(item.id) === String(modelo?.idMarca || ''))

    const extra = Number(modelo?.extraPorModelo || 0)
    const total = (Number(vehiculo?.precioDia || 0) + extra) * Number(formulario.numDias)

    resumen.value = {
      marca: marca?.nombre || '',
      modelo: modelo?.modelo || '',
      clienteNombre: cliente?.nombre || '',
      clienteDni: cliente?.dni || '',
      total
    }
    mensaje.value = 'Alquiler registrado correctamente.'
  } catch (error) {
    mensaje.value = `No se pudo registrar el alquiler: ${error.message}`
  }
}

onMounted(cargarDatos)
</script>

<template>
  <PageCard title="Alquiler">
    <div class="filters-row">
      <label>
        Marca
        <select v-model="marcaSeleccionada" @change="onMarcaChange">
          <option value="">Selecciona una marca</option>
          <option v-for="marca in marcas" :key="marca.id" :value="marca.id">{{ marca.nombre }}</option>
        </select>
      </label>

      <label>
        Modelo
        <select v-model="modeloSeleccionado" :disabled="!marcaSeleccionada">
          <option value="">Selecciona un modelo</option>
          <option v-for="modelo in modelosFiltrados" :key="modelo.id" :value="modelo.id">
            {{ modelo.modelo }}
          </option>
        </select>
      </label>

      <button type="button" :disabled="!puedeBuscar" @click="prepararAlquiler">Seleccionar</button>
    </div>

    <p class="status" :class="{ ok: mensaje.includes('correctamente') }">{{ mensaje }}</p>

    <form class="form-grid" v-if="mostrarFormulario" @submit.prevent="alquilar">
      <label>
        Vehiculo
        <select v-model="formulario.idVehiculo" required>
          <option value="" disabled>Selecciona un vehiculo</option>
          <option v-for="vehiculo in vehiculosFiltrados" :key="vehiculo.id" :value="vehiculo.id">
            #{{ vehiculo.id }} - {{ vehiculo.precioDia }} EUR/dia
          </option>
        </select>
      </label>

      <label>
        Cliente
        <select v-model="formulario.idCliente" required>
          <option value="" disabled>Selecciona un cliente</option>
          <option v-for="cliente in clientes" :key="cliente.id" :value="cliente.id">
            {{ cliente.nombre }} ({{ cliente.dni }})
          </option>
        </select>
      </label>

      <label>
        Numero de dias
        <input v-model.number="formulario.numDias" type="number" min="1" step="1" required />
      </label>

      <label>
        Fecha de inicio
        <input v-model="formulario.fechaInic" type="text" placeholder="dd/mm/aaaa" required />
      </label>

      <button type="submit">Alquilar</button>
    </form>

    <div v-if="resumen" class="summary-box">
      <h3>Resumen del alquiler</h3>
      <p>Marca: {{ resumen.marca }}</p>
      <p>Modelo: {{ resumen.modelo }}</p>
      <p>Cliente: {{ resumen.clienteNombre }} ({{ resumen.clienteDni }})</p>
      <p>Total a pagar: {{ resumen.total }} EUR</p>
    </div>
  </PageCard>
</template>