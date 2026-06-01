/// <reference types="vitest" />
import { defineConfig } from 'vite'
import { join } from 'path'
import { codeInspectorPlugin } from 'code-inspector-plugin'
import react from '@vitejs/plugin-react'
import * as dotenv from 'dotenv'

const APP_ENV = process.env.VITE_APP_ENV

dotenv.config({ path: `../../.env.${APP_ENV}` })

const { VITE_CONTEXT_PATH = '', VITE_SYSTEM_URL_ORDER = '' } = process.env

export default defineConfig({
	base: VITE_CONTEXT_PATH + '/',
	plugins: [
		codeInspectorPlugin({
			bundler: 'vite'
		}),
		react()
	],
	resolve: {
		// 配置路径别名
		alias: {
			'@': join(__dirname, './src'),
			'@oms': join(__dirname, '../oms/src'),
			'@shared': join(__dirname, '../../shared')
		}
	},
	css: {
		preprocessorOptions: {
			less: {
				modifyVars: {
					// 此处也可设置直角、边框色、字体大小等
					'primary-color': '#503FA6',
					'heading-color': '#333'
					// 'border-radius-base': '6px'
				},
				javascriptEnabled: true
			},
			scss: {
				additionalData: '@use "@/assets/style/var.scss" as *;'
				// javascriptEnabled: true
			}
		}
	},
	server: {
		// host: '127.0.0.1',
		port: 1500,
		open: true,
		proxy: {
			'/gateway': {
				// target: APP_HOST[APP_ENV || ''],
				target: VITE_SYSTEM_URL_ORDER,
				changeOrigin: true
				// rewrite: (path) => path.replace(/^\/gateway/, '')
			}
		}
	},
	build: {
		minify: 'terser',
		terserOptions: {
			compress: {
				drop_console: APP_ENV === 'uat' || APP_ENV === 'prod',
				drop_debugger: true
			}
		},
		rollupOptions: {
			output: {
				chunkFileNames: 'static/js/chunk/[name]-[hash].js',
				entryFileNames: 'static/js/entry/[name]-[hash].js',
				assetFileNames: 'static/[ext]/[name]-[hash].[ext]'
			}
		},
		target: ['edge90', 'chrome90', 'firefox90', 'safari15']
	},
	test: {
		globals: true,
		environment: 'jsdom',
		setupFiles: './RTLInVitest.setup.ts',
		includeSource: ['src/**/*.{js,ts,tsx}']
	},
	define: {
		'import.meta.vitest': 'undefined'
	}
})
