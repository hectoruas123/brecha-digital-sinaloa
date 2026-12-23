<script setup>
import escuela from './datos/escuela.json'
import { fmt, porc } from './analisis'

const { abandono, reprobacion, ingreso } = escuela
const superior = abandono.niveles[2]
const topeIngreso = Math.max(...ingreso.niveles.map(n => n.pesos))
</script>

<template>
  <section class="escuela">
    <h2>¿Quién deja la escuela en Sinaloa?</h2>
    <p>
      En el ciclo {{ abandono.ciclo }}, el abandono universitario en Sinaloa fue de {{ porc(superior.sinaloa) }}; en el país,
      de {{ porc(superior.pais) }}. Estos datos son de todo el estado: no encontramos cifras oficiales por municipio.
    </p>
    <div class="paneles">
      <div>
        <h3>Abandono escolar, {{ abandono.ciclo }}</h3>
        <div v-for="n in abandono.niveles" :key="n.nivel" class="grupo">
          <p>{{ n.nivel }}</p>
          <p class="dato"><span>Sinaloa</span><span class="barra"><i :style="{ width: n.sinaloa * 5 + '%', background: '#2B1375' }" /></span><b>{{ porc(n.sinaloa) }}</b></p>
          <p class="dato"><span>México</span><span class="barra"><i :style="{ width: n.pais * 5 + '%', background: '#A28BDF' }" /></span><b>{{ porc(n.pais) }}</b></p>
        </div>
        <p class="nota">Fuente: <a :href="abandono.url" target="_blank" rel="noopener">{{ abandono.fuente }}</a>. Preparatoria es media superior y universidad es educación superior; ambas incluyen modalidad no escolarizada.</p>
      </div>
      <div>
        <h3>Reprobación en Sinaloa, {{ reprobacion.ciclo }}</h3>
        <p v-for="n in reprobacion.niveles" :key="n.nivel" class="dato"><span>{{ n.nivel }}</span><span class="barra"><i :style="{ width: n.sinaloa * 5 + '%', background: '#2B1375' }" /></span><b>{{ porc(n.sinaloa) }}</b></p>
        <p class="nota">Fuente: <a :href="reprobacion.url" target="_blank" rel="noopener">{{ reprobacion.fuente }}</a>. Ese reporte no incluye reprobación universitaria.</p>

        <h3>Ingreso promedio cada tres meses en Sinaloa, {{ ingreso.anio }}</h3>
        <p v-for="n in ingreso.niveles" :key="n.nivel" class="dato"><span>{{ n.nivel }}</span><span class="barra"><i :style="{ width: (100 * n.pesos) / topeIngreso + '%', background: '#2B1375' }" /></span><b>${{ fmt(n.pesos) }}</b></p>
        <p class="nota">Fuente: <a :href="ingreso.url" target="_blank" rel="noopener">{{ ingreso.fuente }}</a>. Incluye estudios completos o incompletos de cada nivel. Es un promedio, no una garantía: también influyen la edad, el tipo de trabajo y el lugar.</p>
      </div>
    </div>
  </section>
</template>
