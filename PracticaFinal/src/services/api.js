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