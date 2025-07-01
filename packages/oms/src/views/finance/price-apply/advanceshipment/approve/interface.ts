interface FailData {
	type?: string
	width?: number
	title: string
	msg: string
	warningMsg?: string
	table?: undefined | { [key: string]: string | number }[]
}



export type { FailData,  }