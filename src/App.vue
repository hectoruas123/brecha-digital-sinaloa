<script setup>
import { computed, reactive, ref } from 'vue'
import GeoJSON from 'ol/format/GeoJSON'
import { COLORES, cambian, capa, clase, cortes, estado, extension, fmt, indicadores, municipios, porc } from './analisis'
import Actividades from './Actividades.vue'
import Escuela from './Escuela.vue'

const metodo = ref('grupos')
const indicador = ref('pct')
const ind = computed(() => indicadores[indicador.value])
const ordenados = computed(() => [...municipios].sort((a, b) => b[indicador.value] - a[indicador.value]))
const cve = ref('')
const elegido = computed(() => municipios.find(m => m.cve === cve.value))
const vista = { extension, extensionMargen: 16 }

const estilo = computed(() => ({
  stroke: '#FFFFFF',
  'stroke-width': 1.2,
  categorias: {
    atributo: `${indicador.value}_${metodo.value}`,
    estilo: Object.fromEntries(COLORES.map((fill, i) => ['c' + i, { fill }])),
  },
}))
const contorno = computed(() => ({
  type: 'FeatureCollection',
  features: capa.features.filter(f => f.properties.cve === cve.value),
}))
const globo = p => `<b>${p.nombre}</b><br>${ind.value.texto(p[indicador.value])} ${ind.value.corto}`

// El mapa avisa dónde se hizo clic; aquí se busca qué municipio está en ese punto.
const figuras = new GeoJSON().readFeatures(capa)
function alClic({ coordenadas }) {
  const f = figuras.find(x => x.getGeometry().intersectsCoordinate(coordenadas))
  if (f) cve.value = f.get('cve')
}

const rangos = computed(() =>
  COLORES.map((color, i) => ({ color, de: cortes[indicador.value][metodo.value][i], a: cortes[indicador.value][metodo.value][i + 1] }))
)

const clases = ref([])
const accesibilidad = reactive({
  modificarClasesAccesibles: v => (clases.value = v),
  restablecer: () => (clases.value = []),
})
</script>

<template>
  <div :class="clases">
    <SisdaiMenuAccesibilidad :objetoStore="accesibilidad" perfilColor="sisdai" />
    <header class="encabezado-mapa">
      <div class="caja">
        <h1>Brecha digital y trayectoria escolar en Sinaloa</h1>
        <p class="subtitulo">Mapa web educativo</p>
        <p>
          En 2020, <b>{{ porc(estado.pct) }}</b> de las viviendas del estado tenía internet. En
          {{ municipios[0].nombre }} era {{ porc(municipios[0].pct) }} y en
          {{ municipios[municipios.length - 1].nombre }}, {{ porc(municipios[municipios.length - 1].pct) }}.
        </p>
      </div>
    </header>

    <main class="caja">
      <nav class="indicadores" aria-label="Elige qué ver en el mapa">
        <button v-for="(x, k) in indicadores" :key="k" type="button" :class="[indicador === k ? 'boton-primario' : 'boton-secundario', 'boton-chico']" :aria-pressed="indicador === k" @click="indicador = k">{{ x.nombre }}</button>
      </nav>
      <p class="detalle">{{ ind.detalle }}. Sinaloa: <b>{{ ind.texto(estado[indicador]) }}</b></p>
      <section class="tablero" aria-label="Mapa y lista de municipios">
        <div>
          <SisdaiMapa
            class="mapa-sinaloa"
            :vista="vista"
            descripcion="Mapa de Sinaloa por municipio, coloreado según el indicador elegido. La lista de municipios contiene los mismos datos."
            @clickVista="alClic"
          >
            <SisdaiCapaVectorial id="municipios" titulo="Municipios" :fuente="capa" :estilo="estilo" :globoInformativo="globo" :posicion="1" />
            <SisdaiCapaVectorial id="elegido" titulo="Municipio elegido" :fuente="contorno" :estilo="{ stroke: '#E8590C', 'stroke-width': 4 }" :posicion="2" />
          </SisdaiMapa>
          <ul class="leyenda" :aria-label="ind.detalle">
            <li v-for="r in rangos" :key="r.color"><i :style="{ background: r.color }" />{{ r.de.toFixed(1) }} a {{ ind.texto(r.a) }}</li>
          </ul>
          <div class="ficha" aria-live="polite">
            <template v-if="elegido">
              <h2>{{ elegido.nombre }}</h2>
              <p>{{ porc(elegido.pct) }} de las viviendas tenía internet: {{ fmt(elegido.con_internet) }} de {{ fmt(elegido.viviendas) }}. {{ porc(elegido.computadora) }} tenía computadora.</p>
              <p>{{ porc(elegido.asisten) }} de los jóvenes de 15 a 17 años asistía a la escuela. La escolaridad promedio era de {{ elegido.grado.toFixed(1) }} años.</p>
            </template>
            <p v-else>Toca un municipio en el mapa o en la lista para ver sus datos.</p>
          </div>
        </div>
        <div>
          <h2>De mayor a menor</h2>
          <ol class="lista">
            <li v-for="m in ordenados" :key="m.cve">
              <button type="button" :aria-pressed="m.cve === cve" @click="cve = m.cve">
                <span>{{ m.nombre }}</span>
                <span class="barra"><i :style="{ width: (100 * m[indicador]) / ind.tope + '%', background: COLORES[clase(m, indicador, metodo)] }" /></span>
                <b>{{ ind.texto(m[indicador]) }}</b>
              </button>
            </li>
          </ol>
        </div>
      </section>

      <Escuela />

      <Actividades v-model:metodo="metodo" v-model:indicador="indicador" :elegido="elegido" :cambian="cambian" />

      <section class="fuente">
        <h2>De dónde salen los datos</h2>
        <p>
          INEGI, Censo de Población y Vivienda 2020, Principales resultados por localidad (ITER), Sinaloa. El porcentaje
          es viviendas con internet (VPH_INTER) entre viviendas particulares habitadas con características captadas
          (VIVPARH_CV). Límites municipales: INEGI, simplificados para esta página. El mapa muestra los 18 municipios
          que existían en 2020.
        </p>
        <p>
          Computadora: VPH_PC entre VIVPARH_CV. Jóvenes en la escuela: P15A17A entre P_15A17; el resto incluye a quienes no
          asistían y a quienes no respondieron. Escolaridad: GRAPROES. Todos del Censo 2020.
        </p>
        <p>Prototipo educativo hecho con las bibliotecas libres Sisdai. No es un sitio oficial de INEGI ni de la Secihti.</p>
      </section>
    </main>
    <footer class="autor">
      <div class="caja">
        <h2>Autores</h2>
        <div class="autores">
        <div>
        <p><b>Héctor Luis López López</b></p>
        <p>Facultad de Informática Mazatlán, Universidad Autónoma de Sinaloa</p>
        <p>ORCID: <a href="https://orcid.org/0000-0002-9401-9807" target="_blank" rel="noopener">https://orcid.org/0000-0002-9401-9807</a></p>
        <p>Correo: <a href="mailto:hector.lopezlopez@uas.edu.mx">hector.lopezlopez@uas.edu.mx</a></p>
        </div>
        <div>
        <p><b>Cielo Estrella Meza González</b></p>
        <p>Facultad de Informática Mazatlán, Universidad Autónoma de Sinaloa</p>
        <p>ORCID: <a href="https://orcid.org/0009-0007-8043-4448" target="_blank" rel="noopener">https://orcid.org/0009-0007-8043-4448</a></p>
        <p>Correo: <a href="mailto:cielo.estrella83@gmail.com">cielo.estrella83@gmail.com</a></p>
        </div>
        </div>
      </div>
    </footer>
  </div>
</template>
