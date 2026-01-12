import { SchemaBase } from '@/components/form-render'
import { TAB_KEY } from './config'
import { ColumnsType } from '@shared/deps/antd'
import React from '@shared/deps/react'

interface State {
	tabKey: TAB_KEY
	loading: Partial<Record<TAB_KEY, boolean>>
	selectedRowKeys: Partial<Record<TAB_KEY, React.Key[]>>
	selectedRows: Partial<Record<TAB_KEY, Partial<Columns>[]>>
}

interface PropertiesConfig {
	tabKey: TAB_KEY
}

type GetPropertiesProps = (config?: Partial<PropertiesConfig>) => Record<string, Partial<SchemaBase>>

interface Columns {
	id: number
	eventType: string
	orderDeliveryInfoId: number
}

interface ColumnsConfig {
	tabKey: TAB_KEY
	onErrorLogView: (value: string) => void
}

type GetColumnsProps = (config?: Partial<ColumnsConfig>) => ColumnsType<Partial<Columns>>

export type { State, GetPropertiesProps, Columns, GetColumnsProps }
