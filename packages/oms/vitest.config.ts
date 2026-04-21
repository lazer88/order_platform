import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { join } from 'path'

export default defineConfig({
	plugins: [react()],
	resolve: {
		alias: {
			'@': join(__dirname, './src'),
			'@oms': join(__dirname, './src'),
			'@shared': join(__dirname, '../../shared')
		}
	},
	test: {
		globals: true,
		environment: 'jsdom',
		setupFiles: ['./src/RTLInVitest.setup.ts'],
		includeSource: ['src/**/*.{js,ts,tsx}'],
		include: [
			'src/**/*.{test,spec}.{js,ts,tsx}',
			'../../shared/src/**/*.{test,spec}.{js,ts,tsx}'
		]
	},
	define: {
		'import.meta.vitest': 'undefined'
	}
})
