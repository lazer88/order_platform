interface FCP {
	status: 'create' | 'update'
	current: number
}

interface Columns {
	id: number
	quantity: number
}

type AddressInfoHandlerProps = (
	provinceCode?: number,
	provinceName?: string,
	cityCode?: number,
	cityName?: string,
	downtownCode?: number,
	downtownName?: string,
	details?: string
) => { code: (number | undefined)[]; region: (string | undefined)[]; details?: string } | undefined

export type { FCP, Columns, AddressInfoHandlerProps }
