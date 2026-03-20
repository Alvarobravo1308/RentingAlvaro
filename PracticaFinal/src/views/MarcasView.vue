<script setup>
import { computed, onMounted, ref } from 'vue'
import PageCard from '../components/PageCard.vue'
import { getMarcas, getModelos, getVehiculos } from '../services/api'

const marcas = ref([])
const modelos = ref([])
const vehiculos = ref([])
const marcaSeleccionada = ref('')
const cargando = ref(false)
const mensaje = ref('')

const precioMedioPorMarca = computed(() => {
  const mapa = {}

  marcas.value.forEach((marca) => {
    const modelosMarca = modelos.value.filter((modelo) => String(modelo.idMarca) === String(marca.id))
    const idsModelos = modelosMarca.map((modelo) => String(modelo.id))
    const vehiculosMarca = vehiculos.value.filter((vehiculo) => idsModelos.includes(String(vehiculo.idModelo)))

    if (!vehiculosMarca.length) {
      mapa[String(marca.id)] = 0
      return
    }

    const total = vehiculosMarca.reduce((acc, vehiculo) => acc + Number(vehiculo.precioDia || 0), 0)
    mapa[String(marca.id)] = total / vehiculosMarca.length
  })

  return mapa
})

const marcasOrdenadas = computed(() => {
  return [...marcas.value].sort(
    (a, b) => (precioMedioPorMarca.value[String(b.id)] || 0) - (precioMedioPorMarca.value[String(a.id)] || 0)
  )
})

const modelosEnStockMarca = computed(() => {
  if (!marcaSeleccionada.value) {
    return []
  }

  return modelos.value
    .filter((modelo) => String(modelo.idMarca) === String(marcaSeleccionada.value))
    .map((modelo) => {
      const vehiculosModelo = vehiculos.value.filter(
        (vehiculo) => String(vehiculo.idModelo) === String(modelo.id)
      )

      if (!vehiculosModelo.length) {
        return null
      }

      const total = vehiculosModelo.reduce((acc, vehiculo) => acc + Number(vehiculo.precioDia || 0), 0)
      return {
        id: modelo.id,
        nombre: modelo.modelo,
        precioMedio: total / vehiculosModelo.length,
        unidades: vehiculosModelo.length
      }
    })
    .filter(Boolean)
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

onMounted(cargarDatos)
</script>

<template>
  <PageCard title="Marcas">
    <p v-if="cargando">Cargando...</p>
    <p v-if="mensaje" class="status">{{ mensaje }}</p>

    <div class="split-layout" v-if="!cargando && !mensaje">
      <div>
        <h3>Listado por precio medio</h3>
        <ul class="list-reset">
          <li v-for="marca in marcasOrdenadas" :key="marca.id">
            <button class="list-button" @click="marcaSeleccionada = String(marca.id)">
              {{ marca.nombre }} - {{ Math.round(precioMedioPorMarca[String(marca.id)] || 0) }} EUR/dia
            </button>
          </li>
        </ul>
      </div>

      <div>
        <h3>Modelos en stock</h3>
        <p v-if="!marcaSeleccionada">Selecciona una marca para ver sus modelos.</p>
        <ul class="list-reset" v-else-if="modelosEnStockMarca.length">
          <li v-for="modelo in modelosEnStockMarca" :key="modelo.id" class="stock-row">
            <span>{{ modelo.nombre }}</span>
            <span>{{ Math.round(modelo.precioMedio) }} EUR/dia</span>
            <span>{{ modelo.unidades }} unidad(es)</span>
          </li>
        </ul>
        <p v-else>La marca seleccionada no tiene modelos en stock.</p>
      </div>
    </div>
  </PageCard>
</template>