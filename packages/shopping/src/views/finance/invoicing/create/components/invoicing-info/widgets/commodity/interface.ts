import { ColumnsType } from '@shared/deps/antd'
import { WidgetProps } from '@shared/deps/form-render'
import { Columns } from '../../../commodity-select/interface'
import React from 'react'

interface FCP extends WidgetProps {
	value: Partial<Columns>[]
}

interface GetColumnsConfig {
	actions: React.FC<Partial<Columns>>
}

type GetColumnsProps = (config: Partial<GetColumnsConfig>) => ColumnsType<Partial<Columns>>

export type { FCP, Columns, GetColumnsProps }
