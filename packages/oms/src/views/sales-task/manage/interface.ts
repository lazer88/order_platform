import React from 'react'
import { ColumnsType } from 'antd/es/table'
import { SALES_TASK_STATUS } from './view/components/header/config'
import { ACTION } from './config'
import { TASK_TEMPLATE_TYPE } from './create/components/task/widgets/detail/config'

interface Columns {
	id: number
	code: string
	name: string
	productionCategoryName: string
	salesYear: number
	status: SALES_TASK_STATUS
	taskTemplateType: TASK_TEMPLATE_TYPE
	orgName: string
	taskStartDate: number
	taskEndDate: number
	statusActionList: ACTION[]
	updatedByNickName: string
	updatedByUserName: string
}

type ColumnsMergeProps<T> = (config: Partial<{ actions: React.FC<T> }>) => ColumnsType<T>

export type { Columns, ColumnsMergeProps }
