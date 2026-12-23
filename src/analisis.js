// Cálculos del mapa. No hay cifras escritas a mano: todo sale de la carpeta datos.
import geo from './datos/municipios.json'
import totalEstado from './datos/estado.json'

export const COLORES = ['#E4DEFC', '#A28BDF', '#6A3FD6', '#2B1375']
export const fmt = n => n.toLocaleString('es-MX')
export const porc = n => n.toFixed(1) + ' %'

export const municipios = geo.features
  .map(({ properties: p }) => ({
    ...p,
    pct: (100 * p.con_internet) / p.viviendas,
    computadora: (100 * p.con_computadora) / p.viviendas,
    asisten: (100 * p.jovenes_asisten) / p.jovenes,
    sin: p.viviendas - p.con_internet,
  }))
  .sort((a, b) => b.pct - a.pct)

const suma = campo => municipios.reduce((t, m) => t + m[campo], 0)
export const estado = { viviendas: suma('viviendas'), con_internet: suma('con_internet'), grado: totalEstado.grado }
estado.pct = (100 * estado.con_internet) / estado.viviendas
estado.computadora = (100 * suma('con_computadora')) / estado.viviendas
estado.asisten = (100 * suma('jovenes_asisten')) / suma('jovenes')

export const indicadores = {
  pct: { nombre: 'Internet en casa', corto: 'con internet', detalle: 'Porcentaje de viviendas con internet, 2020', texto: porc, tope: 100 },
  computadora: { nombre: 'Computadora en casa', corto: 'con computadora', detalle: 'Porcentaje de viviendas con computadora, laptop o tablet, 2020', texto: porc, tope: 100 },
  asisten: { nombre: 'Jóvenes de 15 a 17 en la escuela', corto: 'de jóvenes de 15 a 17 asiste a la escuela', detalle: 'Porcentaje de jóvenes de 15 a 17 años que asistía a la escuela, 2020', texto: porc, tope: 100 },
  grado: { nombre: 'Años de escolaridad', corto: 'años de escolaridad en promedio', detalle: 'Grado promedio de escolaridad de la población de 15 años y más, 2020', texto: n => n.toFixed(1), tope: 16 },
}

function cuantil(valores, q) {
  const i = (valores.length - 1) * q
  const b = Math.floor(i)
  return valores[b] + (i - b) * ((valores[b + 1] ?? valores[b]) - valores[b])
}

export const cortes = Object.fromEntries(
  Object.keys(indicadores).map(k => {
    const v = municipios.map(m => m[k]).sort((a, b) => a - b)
    const min = v[0]
    const max = v[v.length - 1]
    return [
      k,
      {
        grupos: [min, cuantil(v, 0.25), cuantil(v, 0.5), cuantil(v, 0.75), max],
        intervalos: [0, 1, 2, 3, 4].map(i => min + ((max - min) * i) / 4),
      },
    ]
  })
)

export function clase(m, indicador, metodo) {
  const [, a, b, c] = cortes[indicador][metodo]
  const v = m[indicador]
  return v < a ? 0 : v < b ? 1 : v < c ? 2 : 3
}

// Cada municipio lleva su clase de color para cada indicador y forma de repartir, p. ej. "pct_grupos".
export const capa = {
  type: 'FeatureCollection',
  features: geo.features.map(f => {
    const m = municipios.find(x => x.cve === f.properties.cve)
    const clases = {}
    for (const k in indicadores) for (const met of ['grupos', 'intervalos']) clases[`${k}_${met}`] = 'c' + clase(m, k, met)
    return { ...f, properties: { ...m, ...clases } }
  }),
}

export const extension = (() => {
  const xs = []
  const ys = []
  const recorrer = c => (typeof c[0] === 'number' ? (xs.push(c[0]), ys.push(c[1])) : c.forEach(recorrer))
  geo.features.forEach(f => recorrer(f.geometry.coordinates))
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
})()

export const cambian = municipios.filter(m => clase(m, 'pct', 'grupos') !== clase(m, 'pct', 'intervalos')).length
