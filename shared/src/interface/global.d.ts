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
