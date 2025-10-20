declare module 'xlsx-preview' {
	interface XlsxOptions {
		output?: 'string' | 'arrayBuffer'
		separateSheets: boolean
		minimumRows: number
		minimumCols: number
	}
	function xlsx2Html(data: ArrayBuffer, options?: Partial<XlsxOptions>): Promise<string>
	export { xlsx2Html }
}

declare module 'react-custom-scrollbars' {
	const content: any
	export default content
}

declare module '@orez/ofd.js' {
	function parseOfdDocument(e: { ofd: File; success: (e: any) => void; fail?: (e: string) => void }): void
	function renderOfd(maxWidth: number, e: any): HTMLDivElement[]
	export { parseOfdDocument, renderOfd }
}

declare module '*.module.scss' {
	const classes: Record<string, string>
	export default classes
}
