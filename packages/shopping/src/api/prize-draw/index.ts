import { PRICE_DRAW_API, get, post } from '../request'

// 生成系统号码
export const priceDrawGenerate = (data: object) => post(`${PRICE_DRAW_API}/prizeDraw/drawCodeGenerate`, { data })

// 录入单号
export const recordOrder = (data: object) => post(`${PRICE_DRAW_API}/recordOrder/add`, { data })

// 获取录入字典
export const getRecordOrderDictionaryByCode = (code: string) =>
	get<
		{
			name: string
			code: string
			value: number
			sort: number
		}[]
	>(`${PRICE_DRAW_API}/dictionary/listDictionariesByCode`, {
		params: {
			code
		}
	})
