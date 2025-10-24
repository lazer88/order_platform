import { ColumnsType } from '@/components/table-config/interface'
import { Columns } from '../../../commodity-select/commodity-table/interface'
import React from 'react'
import { WidgetProps } from '@shared/deps/form-render'

interface FCP extends WidgetProps {
	value: Partial<Columns>[]
}

interface ColumnsMergeConfig {
	actions: React.FC<Partial<Columns>>
}

type ColumnsMerge = (config: Partial<ColumnsMergeConfig>) => ColumnsType<Partial<Columns>>

export type { FCP, ColumnsMerge, Columns }
