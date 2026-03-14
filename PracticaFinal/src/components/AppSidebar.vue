<script setup>
const links = [
  { to: '/', label: 'Inicio' },
  { to: '/marcas', label: 'Marcas' },
  { to: '/nueva-marca', label: 'Nueva marca' },
  { to: '/modelos', label: 'Modelos' },
  { to: '/nuevo-modelo', label: 'Nuevo Modelo' },
  { to: '/vehiculos', label: 'Vehiculos' },
  { to: '/nuevo-vehiculo', label: 'Nuevo Vehiculo' },
  { to: '/alquiler', label: 'Alquiler' },
  { to: '/clientes', label: 'Clientes' }
]
</script>

<template>
  <aside class="sidebar">
    <h1 class="brand">App de Renting</h1>
    <nav>
      <RouterLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="nav-link"
      >
        {{ link.label }}
      </RouterLink>
    </nav>
  </aside>
</template>