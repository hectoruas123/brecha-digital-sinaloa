<script setup>
import { computed, reactive, ref } from 'vue'
import { estado, fmt, municipios, porc } from './analisis'
import escuela from './datos/escuela.json'

const props = defineProps({ elegido: Object, cambian: Number })
const metodo = defineModel('metodo')
const indicador = defineModel('indicador')
function cambiarColores(m) {
  indicador.value = 'pct'
  metodo.value = m
}

const mayor = municipios[0]
const menor = municipios[municipios.length - 1]
const masSin = [...municipios].sort((a, b) => b.sin - a.sin)[0]
const porNombre = [...municipios].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

const nombre = ref('')
const r = reactive({ menor: null, calculo: '', calculoMsg: null, sin: '', sinMsg: null, donde: '', cortes: '', par: '', parMsg: null, causas: '', obstaculo: '', apoyo: '', compromiso: '' })

function responderMenor() {
  indicador.value = 'pct'
  const m = props.elegido
  if (!m) return (r.menor = { bien: false, texto: 'Primero toca un municipio en el mapa.' })
  r.menor =
    m.cve === menor.cve
      ? { bien: true, texto: `Correcto: ${m.nombre}, con ${porc(m.pct)}. Le faltan ${(mayor.pct - m.pct).toFixed(1)} puntos para igualar a ${mayor.nombre}.` }
      : { bien: false, texto: `${m.nombre} tiene ${porc(m.pct)}. Hay otro municipio más bajo: busca el color más claro.` }
}

const caso = ref(porNombre[Math.floor(Math.random() * porNombre.length)])
function otroCaso() {
  const resto = porNombre.filter(m => m.cve !== caso.value.cve)
  caso.value = resto[Math.floor(Math.random() * resto.length)]
  r.calculo = ''
  r.calculoMsg = null
}
function revisarCalculo() {
  const n = parseFloat(String(r.calculo).replace(',', '.'))
  if (isNaN(n)) return (r.calculoMsg = { bien: false, texto: 'Escribe un número, por ejemplo 45.2' })
  const c = caso.value
  const bien = Math.abs(n - c.pct) <= 0.1
  let pista = 'Divide las viviendas con internet entre el total y multiplica por 100.'
  if (Math.abs(n - c.pct / 100) < 0.01) pista = 'Vas bien: solo falta multiplicar por 100.'
  else if (Math.abs(n - (100 - c.pct)) <= 0.1) pista = 'Ese es el porcentaje de viviendas sin internet.'
  r.calculoMsg = {
    bien,
    texto: bien ? `Correcto: ${fmt(c.con_internet)} ÷ ${fmt(c.viviendas)} × 100 = ${porc(c.pct)}.` : pista,
  }
}

function responderSin() {
  const m = municipios.find(x => x.cve === r.sin)
  if (!m) return (r.sinMsg = { bien: false, texto: 'Elige un municipio de la lista.' })
  r.sinMsg =
    m.cve === masSin.cve
      ? { bien: true, texto: `Correcto: ${m.nombre} tiene ${fmt(m.sin)} viviendas sin internet. ${menor.nombre} tiene el porcentaje más bajo, pero son ${fmt(menor.sin)} viviendas.` }
      : { bien: false, texto: `${m.nombre} tiene ${fmt(m.sin)} viviendas sin internet, y hay otro con más. Piensa en el tamaño de cada municipio.` }
}

// Dos municipios que muestran que más internet no siempre va con más jóvenes en la escuela.
const uno = municipios.find(m => m.nombre === 'Elota')
const otro = municipios.find(m => m.nombre === 'Badiraguato')
function responderPar(resp) {
  r.par = resp
  const cierto = uno.asisten > otro.asisten ? 'sí' : 'no'
  r.parMsg = {
    bien: resp === cierto,
    texto: `${resp === cierto ? 'Correcto' : 'Revisa el mapa'}: en ${uno.nombre} asistía ${porc(uno.asisten)} y en ${otro.nombre}, ${porc(otro.asisten)}. El internet ayuda, pero no lo explica todo.`,
  }
}
const superior = escuela.abandono.niveles[2]

const estadoDe = x => (!x ? 'sin responder' : x.bien ? 'correcta' : 'por corregir')
const conReflexion = ref(false)
const aciertos = computed(() => [r.menor, r.calculoMsg, r.sinMsg, r.parMsg].filter(x => x?.bien).length)
const resumen = computed(
  () => `Brecha digital y trayectoria escolar en Sinaloa
Nombre, equipo o clave: ${nombre.value || '(sin nombre)'}
Fecha: ${new Date().toLocaleDateString('es-MX')}
Respuestas correctas: ${aciertos.value} de 4

1. Municipio con menor porcentaje: ${estadoDe(r.menor)}
2. Cálculo de ${caso.value.nombre}: ${r.calculo || '(vacío)'} (${estadoDe(r.calculoMsg)})
3. Municipio con más viviendas sin internet: ${estadoDe(r.sinMsg)}
   ¿Dónde pondrías las conexiones?: ${r.donde || '(vacío)'}
4. ¿Qué mapa usarías?: ${r.cortes || '(vacío)'}
5. ¿Más internet, más jóvenes en la escuela?: ${estadoDe(r.parMsg)}
   Otras causas: ${r.causas || '(vacío)'}
6. Mi carrera y yo: ${conReflexion.value ? `
   Lo que más me dificulta seguir: ${r.obstaculo || '(vacío)'}
   A quién puedo pedir ayuda: ${r.apoyo || '(vacío)'}
   Lo que haré este semestre: ${r.compromiso || '(vacío)'}` : 'reflexión personal, no incluida'}`
)
// Si la página está incrustada en otro sitio, el navegador puede impedir las descargas.
const puedeDescargar = window.self === window.top
function descargar() {
  const limpio = (nombre.value || 'sin-nombre').normalize('NFD').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '')
  const d = new Date()
  const fecha = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-')
  const url = URL.createObjectURL(new Blob(['\ufeff' + resumen.value.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `respuestas_${limpio}_${fecha}.txt`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  copiado.value = 'Se descargó tu archivo. Búscalo en la carpeta Descargas y entrégalo a tu docente.'
}
const copiado = ref('')
const refResumen = ref(null)
async function copiar() {
  try {
    await navigator.clipboard.writeText(resumen.value)
    copiado.value = 'Copiado. Pégalo en un correo o documento para tu docente.'
  } catch {
    refResumen.value.select()
    copiado.value = 'El texto quedó seleccionado: cópialo con Ctrl + C.'
  }
}
</script>

<template>
  <section class="actividades">
    <h2>Actividades</h2>
    <p>Trabajen en equipo o de forma individual. Las respuestas no se guardan solas ni se envían: {{ puedeDescargar ? 'descarga tu archivo' : 'cópialas' }} al final, antes de cerrar la página.</p>

    <article>
      <h3>1. Lee el mapa</h3>
      <p>¿Qué municipio tenía el menor porcentaje de viviendas con internet? Tócalo en el mapa y luego responde.</p>
      <p class="fila">
        <button class="boton-primario boton-chico" type="button" @click="responderMenor">
          Responder{{ elegido ? ' con ' + elegido.nombre : '' }}
        </button>
      </p>
      <p v-if="r.menor" role="status" :class="['aviso', { bien: r.menor.bien }]">{{ r.menor.texto }}</p>
    </article>

    <article>
      <h3>2. Calcula el porcentaje</h3>
      <p>
        En {{ caso.nombre }} había {{ fmt(caso.viviendas) }} viviendas y {{ fmt(caso.con_internet) }} tenían internet.
        ¿Qué porcentaje es? Usa un decimal.
      </p>
      <form class="fila" @submit.prevent="revisarCalculo">
        <label class="a11y-solo-lectura" for="calculo">Porcentaje</label>
        <input id="calculo" v-model="r.calculo" type="text" inputmode="decimal" autocomplete="off" placeholder="0.0" />
        <button class="boton-primario boton-chico" type="submit">Revisar</button>
        <button class="boton-secundario boton-chico" type="button" @click="otroCaso">Otro municipio</button>
      </form>
      <p v-if="r.calculoMsg" role="status" :class="['aviso', { bien: r.calculoMsg.bien }]">{{ r.calculoMsg.texto }}</p>
    </article>

    <article>
      <h3>3. Porcentaje no es lo mismo que cantidad</h3>
      <p>En todo el estado, {{ fmt(estado.viviendas - estado.con_internet) }} viviendas no tenían internet. ¿Qué municipio tenía más viviendas sin internet?</p>
      <form class="fila" @submit.prevent="responderSin">
        <SisdaiSelector v-model="r.sin" etiqueta="Municipio">
          <option v-for="m in porNombre" :key="m.cve" :value="m.cve">{{ m.nombre }}</option>
        </SisdaiSelector>
        <button class="boton-primario boton-chico" type="submit">Revisar</button>
      </form>
      <p v-if="r.sinMsg" role="status" :class="['aviso', { bien: r.sinMsg.bien }]">{{ r.sinMsg.texto }}</p>
      <label for="donde">Si pudieras instalar 1,000 conexiones, ¿en qué municipio empezarías y por qué?</label>
      <textarea id="donde" v-model="r.donde" rows="3" />
    </article>

    <article>
      <h3>4. El mismo dato, dos mapas</h3>
      <p>Cambia la forma de repartir los colores y observa el mapa. Los datos no cambian, pero {{ cambian }} municipios cambian de color.</p>
      <div class="fila" role="group" aria-label="Forma de repartir los colores">
        <button type="button" :class="[metodo === 'grupos' ? 'boton-primario' : 'boton-secundario', 'boton-chico']" :aria-pressed="metodo === 'grupos'" @click="cambiarColores('grupos')">Grupos del mismo tamaño</button>
        <button type="button" :class="[metodo === 'intervalos' ? 'boton-primario' : 'boton-secundario', 'boton-chico']" :aria-pressed="metodo === 'intervalos'" @click="cambiarColores('intervalos')">Intervalos iguales</button>
      </div>
      <label for="cortes">¿Cuál usarías para pedir apoyo al gobierno y cuál para informar? ¿Por qué?</label>
      <textarea id="cortes" v-model="r.cortes" rows="3" />
    </article>

    <article>
      <h3>5. ¿Más internet significa más jóvenes en la escuela?</h3>
      <p>En {{ uno.nombre }}, {{ porc(uno.pct) }} de las viviendas tenía internet; en {{ otro.nombre }}, {{ porc(otro.pct) }}. ¿En {{ uno.nombre }} también asistía a la escuela una mayor parte de los jóvenes de 15 a 17 años? Búscalo en el mapa.</p>
      <div class="fila">
        <button class="boton-secundario boton-chico" type="button" @click="indicador = 'asisten'">Ver ese mapa</button>
        <button class="boton-primario boton-chico" type="button" @click="responderPar('sí')">Sí</button>
        <button class="boton-primario boton-chico" type="button" @click="responderPar('no')">No</button>
      </div>
      <p v-if="r.parMsg" role="status" :class="['aviso', { bien: r.parMsg.bien }]">{{ r.parMsg.texto }}</p>
      <label for="causas">¿Qué otras causas pueden alejar a un joven de la escuela en tu municipio?</label>
      <textarea id="causas" v-model="r.causas" rows="3" />
    </article>

    <article>
      <h3>6. Mi carrera y yo</h3>
      <p>En Sinaloa, el abandono universitario fue de {{ porc(superior.sinaloa) }} en el ciclo {{ escuela.abandono.ciclo }}. Detrás de cada caso hay una historia: dinero, trabajo, familia, salud o materias difíciles. Tú ya llegaste hasta aquí. Lo que escribas aquí es tuyo: solo se entrega si tú lo decides al final.</p>
      <label for="obstaculo">¿Qué es lo que más te dificulta seguir con tu carrera?</label>
      <textarea id="obstaculo" v-model="r.obstaculo" rows="2" />
      <label for="apoyo">¿A quién puedes pedir ayuda? Por ejemplo, tu tutor, un docente, un compañero o tu familia.</label>
      <textarea id="apoyo" v-model="r.apoyo" rows="2" />
      <label for="compromiso">Escribe una acción concreta que harás este semestre por tu carrera.</label>
      <textarea id="compromiso" v-model="r.compromiso" rows="2" />
    </article>

    <article>
      <h3>Entrega tus respuestas</h3>
      <label for="nombre">Nombre, equipo o clave que te dio tu docente</label>
      <input id="nombre" v-model="nombre" type="text" autocomplete="off" />
      <label class="opcion"><input id="con-reflexion" v-model="conReflexion" type="checkbox" /> Incluir mi reflexión personal de la actividad 6. Es opcional.</label>
      <label for="resumen">Resumen</label>
      <textarea id="resumen" ref="refResumen" readonly rows="16" :value="resumen" />
      <p class="fila">
        <button v-if="puedeDescargar" class="boton-primario boton-chico" type="button" @click="descargar">Descargar mis respuestas</button>
        <button :class="[puedeDescargar ? 'boton-secundario' : 'boton-primario', 'boton-chico']" type="button" @click="copiar">Copiar mis respuestas</button>
      </p>
      <p v-if="copiado" role="status">{{ copiado }}</p>
    </article>
  </section>
</template>
