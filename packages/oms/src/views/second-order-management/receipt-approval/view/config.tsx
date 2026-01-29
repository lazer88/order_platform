import { Schema } from '@/components/form-render'
import React from '@shared/deps/react'
import { DictHandler } from '@/utils/common'

interface SchemaHandlerProps {
	taskName: string
	suffix: React.FC<Record<string, any>>
}

type SFC = (config: Partial<SchemaHandlerProps>) => Schema

const dict = await DictHandler('order_delivery_method,order_warehouse_info,order_logistics_company_client', { structure: 2 })

const headerSchema = [
	{
		title: '创建人',
		dataIndex: 'createdByName'
	},
	{
		title: '销售公司',
		dataIndex: 'saleCompanyName'
	}
]
export { dict, headerSchema, }
