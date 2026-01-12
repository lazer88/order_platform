import React, { RefObject } from 'react'
import { ColumnsType } from 'antd/es/table'
import { SALES_TASK_DETAIL_STATUS } from '@oms/views/sales-task/manage/view/components/task/config'
import { TASK_TEMPLATE_TYPE } from '@oms/views/sales-task/manage/view/config'
import { ACTION } from './components/actions'

interface Columns {
	id: number
	code: string
	name: string
	salesYear: number
	status: SALES_TASK_DETAIL_STATUS
	taskStartDate: number
	taskEndDate: number
	taskTemplateType: TASK_TEMPLATE_TYPE
	productionCategoryId: number
	productionCategoryName: string
	updatedTime: number
	taskId: number
	statusActionList: ACTION[]
}

type ColumnsMergeProps<T> = (
	config: Partial<{
		actions: React.FC<T & Partial<{ tableRef: RefObject<{ init: () => void }> }>>
		tableRef: RefObject<{ init: () => void }>
	}>
) => ColumnsType<T>

interface CategoryResut {
	id: number
	name: string
}

interface Category {
	id: number
	name: string
	children: Partial<Category>[]
}

export type { Columns, ColumnsMergeProps, CategoryResut, Category }
