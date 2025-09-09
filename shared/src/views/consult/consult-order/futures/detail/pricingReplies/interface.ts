import { ColumnGroupType, ColumnType, Rule } from "@shared/deps/antd"

export type Item = {
	id?: number
	key: string
	code?: string
	topCode?: string,
	model?: string,
	unit?: string,
	qty?: number
	type?: string
	warningMsg?: string
	signalCode?: string
	isEdit: boolean
}
export interface newColumnType<T> extends ColumnType<T> {
	widget?: string
	maxLength?: number
	editable?: boolean
	options?: any[]
	placeholder?: string
	rules?: Rule[]
	max?: number
	min?: number
	disabled?: boolean
	onChangeValue?: (e: any) => void
}
export type myColumnsType<T = unknown> = ColumnGroupType<T> | newColumnType<T>[]