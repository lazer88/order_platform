// js三方库类型声明
declare module 'react-custom-scrollbars' {
	const content: any
	export = content
}

declare module '@/components/form-view' {
	const content: any
	export = content
}

declare module 'xlsx-style' {
	const content: any
	export = content
}

declare module '*.mp4' {
	const classes: string
	export default classes
}

declare module '@/utils/react-bus' {
	const classes: {
		$on: (name: string, callback: (e: any, e: any) => void) => void
		$emit: (name: string, data?) => void
		$off: (name: string) => void
	}
	export default classes
}

declare module '*.module.scss' {
	const classes: Record<string, string>
	export default classes
}

interface CatchConfig {
	response: {
		data: {
			popupType: 1 | 2
			msg: string
		}
	}
}

declare module '@orez/ofd.js' {
	const ofd: {
		parseOfdDocument: (e: { ofd: File; success: (e: any) => void; fail?: (e: string) => void }) => void
		renderOfd: (maxWidth: number, e: any) => HTMLDivElement[]
	}
	export = ofd
}

declare module 'xlsx-preview' {
	interface XlsxOptions {
		output?: 'string' | 'arrayBuffer'
		separateSheets: boolean
		minimumRows: number
		minimumCols: number
	}
	const content: { xlsx2Html: (data: ArrayBuffer, options?: Partial<XlsxOptions>) => Promise<string> }
	export = content
}
