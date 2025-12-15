import React from 'react'
import { ColumnsType } from 'antd/es/table'
import { SALES_TASK_DETAIL_STATUS } from '@oms/views/sales-task/manage/view/components/task/config'

interface Columns {
	id: number
	taskNo: string
	taskName: string
	taskCategory: string
	saleYear: string
	status: SALES_TASK_DETAIL_STATUS
	taskTimeRange: string[]
	saleCompany: string
	department: string
	updateUser: string
	updateTime: string
	actionNames: string[]
}

type ColumnsMergeProps<T> = (config: Partial<{ actions: React.FC<T> }>) => ColumnsType<T>

export type { Columns, ColumnsMergeProps }
