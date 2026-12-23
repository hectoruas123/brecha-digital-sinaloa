# Brecha digital y trayectoria escolar en Sinaloa: mapa web educativo

Mapa interactivo con datos oficiales sobre conectividad y educación en Sinaloa, con seis actividades para estudiantes de nivel medio superior y superior.

![Mapa de Sinaloa por municipio según el porcentaje de viviendas con internet](docs/pantalla.png)

## Cómo usarlo

**[Abrir el mapa en línea](https://hectoruas123.github.io/brecha-digital-sinaloa/)**

También puedes descargar [docs/index.html](docs/index.html) y abrirlo con doble clic, sin instalación ni conexión a internet. Las respuestas de los estudiantes no se envían a ningún servidor.

## Qué muestra

- **Por municipio:** viviendas con internet, viviendas con computadora, jóvenes de 15 a 17 años que asisten a la escuela y años promedio de escolaridad.
- **Para todo el estado:** abandono escolar, reprobación e ingreso promedio según el nivel de estudios.

## Fuentes de los datos

- INEGI, Censo de Población y Vivienda 2020 (ITER, Sinaloa) y Marco Geoestadístico. El mapa muestra los 18 municipios que existían en 2020, con límites simplificados.
- INEGI, Encuesta Nacional de Ingresos y Gastos de los Hogares 2024, Sinaloa.
- SEP, Principales cifras del Sistema Educativo Nacional 2025-2026 (abandono, ciclo 2024-2025).
- SEP, Indicadores educativos de Sinaloa, 2024 (reprobación, ciclo 2022-2023).

Este es un prototipo educativo. No es un sitio oficial de INEGI, la SEP ni la Secihti.

## Cómo modificarlo

El código fuente está en la carpeta [codigo](codigo). Se necesita [Node.js](https://nodejs.org) 22.

```bash
cd codigo
npm install
npm run dev
npm run build
```

`npm run build` genera `codigo/dist/index.html`. Para actualizar la versión publicada, copia ese archivo a `index.html` y a `docs/index.html`.

## Autores

- Héctor Luis López López, [ORCID 0000-0002-9401-9807](https://orcid.org/0000-0002-9401-9807)
- Cielo Estrella Meza González, [ORCID 0009-0007-8043-4448](https://orcid.org/0009-0007-8043-4448)

Facultad de Informática Mazatlán, Universidad Autónoma de Sinaloa.

## Licencia

El código propio se distribuye con licencia [MIT](LICENSE). Las bibliotecas de terceros conservan sus licencias; sisdai-mapas y sisdai-componentes usan [LGPL 3.0](licencias/LICENCIA-Sisdai-LGPL-3.0.txt). Los datos pertenecen a sus fuentes.
