import '@shared/src/interface/global'

// js三方库类型声明

declare module 'xlsx-style' {
	const content: any
	export = content
}

declare module '*.mp4' {
	const classes: string
	export default classes
}

declare module 'x-data-spreadsheet/dist/locale/zh-cn' {
	const zhCN: any
	export = zhCN
}
