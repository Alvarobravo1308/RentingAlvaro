<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import PageCard from '../components/PageCard.vue'
import { getMarcas, getModelos, getVehiculos, updateModelo } from '../services/api'

const marcas = ref([])
const modelos = ref([])
const vehiculos = ref([])
const marcaSeleccionada = ref('')
const cargando = ref(false)
const mensaje = ref('')
const extraInputs = reactive({})

const modelosMarca = computed(() => {
  if (!marcaSeleccionada.value) {
    return []
  }

  return modelos.value
    .filter((modelo) => String(modelo.idMarca) === String(marcaSeleccionada.value))
    .map((modelo) => {
      const vehiculosModelo = vehiculos.value.filter(
        (vehiculo) => String(vehiculo.idModelo) === String(modelo.id)
      )
      const total = vehiculosModelo.reduce((acc, vehiculo) => acc + Number(vehiculo.precioDia || 0), 0)
      const precioMedio = vehiculosModelo.length ? total / vehiculosModelo.length : 0

      return {
        ...modelo,
        precioMedio
      }
    })
})

async function cargarDatos() {
  cargando.value = true
  mensaje.value = ''
  try {
    const [marcasData, modelosData, vehiculosData] = await Promise.all([
      getMarcas(),
      getModelos(),
      getVehiculos()
    ])
    marcas.value = marcasData
    modelos.value = modelosData
    vehiculos.value = vehiculosData
  } catch (error) {
    mensaje.value = `No se pudieron cargar los datos: ${error.message}`
  } finally {
    cargando.value = false
  }
}

async function guardarExtra(modelo) {
  const nuevoExtra = Number(extraInputs[modelo.id])
  if (!Number.isFinite(nuevoExtra) || nuevoExtra < 0) {
    mensaje.value = 'El extra introducido no es valido.'
    return
  }

  try {
    mensaje.value = ''
    await updateModelo(modelo.id, { extraPorModelo: nuevoExtra })
    await cargarDatos()
    mensaje.value = 'Extra actualizado correctamente.'
  } catch (error) {
    mensaje.value = `No se pudo actualizar el extra: ${error.message}`
  }
}

onMounted(cargarDatos)
</script>

<template>
  <PageCard title="Modelos">
    <div class="modelos-top-filter">
      <label>
        Marca
        <select v-model="marcaSeleccionada">
          <option value="">Selecciona una marca</option>
          <option v-for="marca in marcas" :key="marca.id" :value="marca.id">
            {{ marca.nombre }}
          </option>
        </select>
      </label>
    </div>

    <p v-if="cargando">Cargando...</p>
    <p v-if="mensaje" class="status" :class="{ ok: mensaje.includes('correctamente') }">{{ mensaje }}</p>

    <p v-if="!marcaSeleccionada && !cargando">Selecciona una marca para ver sus modelos.</p>

    <ul v-if="marcaSeleccionada && modelosMarca.length" class="list-reset modelos-list">
      <li v-for="modelo in modelosMarca" :key="modelo.id" class="modelo-row">
        <span>{{ modelo.modelo }}</span>
        <span>{{ Math.round(modelo.precioMedio) }} EUR/dia</span>

        <template v-if="Number(modelo.extraPorModelo) > 0">
          <span>{{ Number(modelo.extraPorModelo) }} EUR extra</span>
        </template>
        <template v-else>
          <div class="inline-form">
            <input
              v-model.number="extraInputs[modelo.id]"
              type="number"
              min="0"
              step="1"
              placeholder="Extra"
            />
            <button type="button" @click="guardarExtra(modelo)">Guardar</button>
          </div>
        </template>
      </li>
    </ul>

    <p v-else-if="marcaSeleccionada && !modelosMarca.length">No hay modelos para la marca seleccionada.</p>
  </PageCard>
</template>