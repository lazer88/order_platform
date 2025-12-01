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

declare module 'mime-lite' {
	function define(options: Record<string, string[]>, force: boolean): void
	function getType(e: string): string
	function getExtension(e: string): string
	export { define, getType, getExtension }
}

declare function showOpenFilePicker(options?: {
	multiple?: boolean
	excludeAcceptAllOption?: boolean
	types?: { description: string; accept: Record<string, string[]> }[]
}): Promise<FileSystemFileHandle[]>

interface FileSystemDirectoryHandle {
	createWritable: () => Promise<{ write: (value: any) => Promise<void>; close: () => Promise<void> }>
	getFile: () => Promise<Promise<{ text: () => Promise<string> }>>
	entries: () => FileSystemDirectoryHandleAsyncIterator<[string, FileSystemHandle]>
}

interface SharedWorkerGlobalScope {
	onconnect: (event: MessageEvent) => void
}
declare var onconnect: SharedWorkerGlobalScope['onconnect']
