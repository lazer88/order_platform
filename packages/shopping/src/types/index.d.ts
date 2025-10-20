import '@shared/src/interface/global'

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

declare module '*.mp4' {
	const classes: string
	export default classes
}

declare module '@/utils/react-bus' {
	const formUnion = <T, K extends T[]>(arr: K) => {
		const randomIndex = Math.floor(Math.random() * arr.length)
		return arr[randomIndex]
	}

	const colors = [
		'closeCurrentPage',
		'update-sub-menu',
		'setBreadcrumbLabel',
		'setRedeliveryApplicationQtyError'
	] as const
	type EventName = (typeof colors)[number]
	const classes: {
		$on: (name: EventName, callback: (e: any, e: any) => void) => void
		$emit: (name: EventName, data?) => void
		$off: (name: EventName) => void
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

declare module 'x-data-spreadsheet/dist/locale/zh-cn' {
	const zhCN: any
	export = zhCN
}
