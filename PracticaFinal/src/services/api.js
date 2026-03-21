const API_URL = import.meta.env.VITE_API_URL || '/api'

function toComparableText(value) {
  return String(value || '').trim().toLowerCase()
}

function validateMarcaPayload(payload) {
  const nombre = String(payload?.nombre || '').trim()
  const origen = String(payload?.origen || '').trim()
  const anioFundacion = Number(payload?.anioFundacion)
  const currentYear = new Date().getFullYear()

  if (!nombre) {
    throw new Error('El nombre de la marca es obligatorio.')
  }

  if (!origen) {
    throw new Error('El pais de origen es obligatorio.')
  }

  if (!Number.isInteger(anioFundacion) || anioFundacion < 1800 || anioFundacion > currentYear) {
    throw new Error(`El anio de fundacion debe estar entre 1800 y ${currentYear}.`)
  }

  return { nombre, origen, anioFundacion }
}

function validateModeloPayload(payload) {
  const idMarca = String(payload?.idMarca || '').trim()
  const modelo = String(payload?.modelo || '').trim()
  const extraPorModelo = Number(payload?.extraPorModelo || 0)

  if (!idMarca) {
    throw new Error('Debes seleccionar una marca.')
  }

  if (!modelo) {
    throw new Error('El nombre del modelo es obligatorio.')
  }

  if (!Number.isFinite(extraPorModelo) || extraPorModelo < 0) {
    throw new Error('El extra por modelo debe ser un numero mayor o igual que 0.')
  }

  return { idMarca, modelo, extraPorModelo }
}

async function fetchJson(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  })

  if (!response.ok) {
    throw new Error(`Error ${response.status}: ${response.statusText}`)
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

function nextStringId(items) {
  const maxId = items.reduce((max, item) => {
    const current = Number(item.id) || 0
    return current > max ? current : max
  }, 0)
  return String(maxId + 1)
}

function normalizeFechaInicio(rawFecha) {
  const value = String(rawFecha || '').trim()
  if (!value) {
    return ''
  }

  // Native date input sends yyyy-mm-dd; keep bbdd format as dd/mm/yyyy.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-')
    return `${day}/${month}/${year}`
  }

  return value
}

export async function getMarcas() {
  return fetchJson('/marcas')
}

export async function createMarca(payload) {
  const marcas = await getMarcas()
  const { nombre, origen, anioFundacion } = validateMarcaPayload(payload)

  const marcaDuplicada = marcas.some(
    (marca) => toComparableText(marca.nombre) === toComparableText(nombre)
  )

  if (marcaDuplicada) {
    throw new Error('Ya existe una marca con ese nombre.')
  }

  const nuevaMarca = {
    id: nextStringId(marcas),
    nombre,
    origen,
    anioFundacion
  }

  return fetchJson('/marcas', {
    method: 'POST',
    body: JSON.stringify(nuevaMarca)
  })
}

export async function getModelos() {
  return fetchJson('/modelos')
}

export async function updateModelo(id, payload) {
  const idModelo = String(id || '').trim()
  if (!idModelo) {
    throw new Error('Id de modelo no valido.')
  }

  const modeloActual = await fetchJson(`/modelos/${idModelo}`)
  const extraPorModelo = Number(payload?.extraPorModelo)

  if (!Number.isFinite(extraPorModelo) || extraPorModelo < 0) {
    throw new Error('El extra por modelo debe ser un numero mayor o igual que 0.')
  }

  return fetchJson(`/modelos/${idModelo}`, {
    method: 'PUT',
    body: JSON.stringify({
      ...modeloActual,
      extraPorModelo
    })
  })
}

export async function createModelo(payload) {
  const { idMarca, modelo, extraPorModelo } = validateModeloPayload(payload)
  const marcas = await getMarcas()
  const modelos = await getModelos()

  const marcaExiste = marcas.some((marca) => String(marca.id) === idMarca)
  if (!marcaExiste) {
    throw new Error('La marca seleccionada no existe.')
  }

  const modeloDuplicado = modelos.some(
    (item) =>
      String(item.idMarca) === idMarca &&
      toComparableText(item.modelo) === toComparableText(modelo)
  )

  if (modeloDuplicado) {
    throw new Error('Ya existe ese modelo para la marca seleccionada.')
  }

  const nuevoModelo = {
    id: nextStringId(modelos),
    idMarca,
    modelo,
    extraPorModelo
  }

  return fetchJson('/modelos', {
    method: 'POST',
    body: JSON.stringify(nuevoModelo)
  })
}

function validateVehiculoPayload(payload) {
  const idModelo = String(payload?.idModelo || '').trim()
  const precioDia = Number(payload?.precioDia)
  const puertas = Number(payload?.puertas)
  const sillaInfantil = Boolean(payload?.sillaInfantil)

  if (!idModelo) {
    throw new Error('Debes seleccionar un modelo.')
  }

  if (!Number.isFinite(precioDia) || precioDia <= 0) {
    throw new Error('El precio por dia debe ser mayor que 0.')
  }

  if (!Number.isInteger(puertas) || puertas < 2 || puertas > 7) {
    throw new Error('El numero de puertas debe estar entre 2 y 7.')
  }

  return { idModelo, precioDia, puertas, sillaInfantil }
}

function validateClientePayload(payload) {
  const nombre = String(payload?.nombre || '').trim()
  const dni = String(payload?.dni || '').trim()

  if (!nombre) {
    throw new Error('El nombre es obligatorio.')
  }

  if (!dni) {
    throw new Error('El DNI es obligatorio.')
  }

  return { nombre, dni }
}

export async function getVehiculos() {
  return fetchJson('/vehiculos')
}

export async function createVehiculo(payload) {
  const vehiculos = await getVehiculos()
  const modelos = await getModelos()
  const { idModelo, precioDia, puertas, sillaInfantil } = validateVehiculoPayload(payload)

  const modeloExiste = modelos.some((modelo) => String(modelo.id) === idModelo)
  if (!modeloExiste) {
    throw new Error('El modelo seleccionado no existe.')
  }

  const nuevoVehiculo = {
    id: nextStringId(vehiculos),
    idModelo,
    precioDia,
    puertas,
    sillaInfantil
  }

  return fetchJson('/vehiculos', {
    method: 'POST',
    body: JSON.stringify(nuevoVehiculo)
  })
}

export async function getClientes() {
  return fetchJson('/clientes')
}

export async function createCliente(payload) {
  const clientes = await getClientes()
  const { nombre, dni } = validateClientePayload(payload)

  const dniDuplicado = clientes.some(
    (cliente) => toComparableText(cliente.dni) === toComparableText(dni)
  )

  if (dniDuplicado) {
    throw new Error('Ya existe un cliente con ese DNI.')
  }

  const nuevoCliente = {
    id: nextStringId(clientes),
    nombre,
    dni,
    alquileres: []
  }

  return fetchJson('/clientes', {
    method: 'POST',
    body: JSON.stringify(nuevoCliente)
  })
}

export async function updateCliente(id, payload) {
  const idCliente = String(id || '').trim()
  if (!idCliente) {
    throw new Error('Id de cliente no valido.')
  }

  const clientes = await getClientes()
  const clienteActual = clientes.find((cliente) => String(cliente.id) === idCliente)

  if (!clienteActual) {
    throw new Error('No se encontro el cliente seleccionado.')
  }

  const { nombre, dni } = validateClientePayload(payload)

  const dniDuplicado = clientes.some(
    (cliente) =>
      String(cliente.id) !== idCliente &&
      toComparableText(cliente.dni) === toComparableText(dni)
  )

  if (dniDuplicado) {
    throw new Error('Ya existe otro cliente con ese DNI.')
  }

  return fetchJson(`/clientes/${idCliente}`, {
    method: 'PUT',
    body: JSON.stringify({
      ...clienteActual,
      nombre,
      dni
    })
  })
}

export async function deleteCliente(id) {
  const idCliente = String(id || '').trim()
  if (!idCliente) {
    throw new Error('Id de cliente no valido.')
  }

  await fetchJson(`/clientes/${idCliente}`, { method: 'DELETE' })
}

export async function registrarAlquiler({ idCliente, idVehiculo, numDias, fechaInic }) {
  const clienteId = String(idCliente || '').trim()
  const vehiculoId = String(idVehiculo || '').trim()
  const dias = Number(numDias)
  const fecha = normalizeFechaInicio(fechaInic)

  if (!clienteId || !vehiculoId || !fecha || !Number.isInteger(dias) || dias <= 0) {
    throw new Error('Debes completar todos los datos del alquiler.')
  }

  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(fecha)) {
    throw new Error('La fecha de inicio debe tener formato dd/mm/aaaa.')
  }

  const [clientes, vehiculos] = await Promise.all([getClientes(), getVehiculos()])
  const cliente = clientes.find((item) => String(item.id) === clienteId)
  const vehiculo = vehiculos.find((item) => String(item.id) === vehiculoId)

  if (!cliente) {
    throw new Error('Cliente no encontrado.')
  }

  if (!vehiculo) {
    throw new Error('Vehiculo no encontrado.')
  }

  const alquileresActuales = Array.isArray(cliente.alquileres) ? cliente.alquileres : []
  const clienteActualizado = {
    ...cliente,
    alquileres: [
      ...alquileresActuales,
      {
        idVehiculo: vehiculoId,
        numDias: dias,
        fechaInic: fecha
      }
    ]
  }

  return fetchJson(`/clientes/${clienteId}`, {
    method: 'PUT',
    body: JSON.stringify(clienteActualizado)
  })
}