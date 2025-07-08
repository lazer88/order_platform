/// <reference types="vitest" />
import { defineConfig } from 'vitest/config'
import { join } from 'path'
import react from '@vitejs/plugin-react'
import { codeInspectorPlugin } from 'code-inspector-plugin'
import * as dotenv from 'dotenv'

const APP_ENV = process.env.VITE_APP_ENV

dotenv.config({ path: `../../.env.${APP_ENV}` })

const orderUrl = process.env.VITE_SYSTEM_URL_ORDER

export default defineConfig({
	base: '/admin/',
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
            '@shared/deps': join(__dirname, '../../shared/deps/'),
		}
	},
	css: {
		preprocessorOptions: {
			less: {
				modifyVars: {
					// 此处也可设置直角、边框色、字体大小等
					'primary-color': '#503fa6',
					'heading-color': '#333'
				},
				javascriptEnabled: true
			},
            scss: {
				additionalData: `@use "@/assets/style/var.scss" as *;`,
				// javascriptEnabled: true
			}
		}
	},
	server: {
		// host: '127.0.0.1',
		port: 1300,
		open: true,
		proxy: {
			'/gateway': {
				// target: APP_HOST[APP_ENV || ''],
				target: orderUrl,
				changeOrigin: true
				// rewrite: (path) => path.replace(/^\/gateway/, '')
			}
		}
	},
	build: {
        outDir: join(__dirname, 'dist'),
        emptyOutDir: true,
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
	optimizeDeps: {
		exclude: ['@antv/x6'],
		include: ['mousetrap']
	},
	test: {
		globals: true,
		environment: "jsdom",
		setupFiles: "./RTLInVitest.setup.ts",
		includeSource: ['src/**/*.{js,ts,tsx}'],
	},
	define: {
		'import.meta.vitest': 'undefined',
	},
})
