export interface IResponseData<T> {
	msg: string
	code: string
	data: T
	popupType: number
	headers?: Partial<{
		'content-disposition': string
		date: string
		filename?: string
	}>
}

export interface IListResponseData<T extends any[]> {
	current: number
	pages: number
	size: number
	searchCount: boolean
	total: number
	records: T
}

export interface IBlobResponseData<T> {
	data: T
	headers: any
}
