import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Genera un solo archivo HTML que se abre sin instalar nada y sin internet.
export default defineConfig({ base: './', build: { target: 'es2019' }, plugins: [vue(), viteSingleFile()] })
