import { Schema } from '@/components/form-render'
import { ACTION_STATUS, failRecordColumns, ViewContext } from '../../redelivery-application/view/config'
import React from '@shared/deps/react'
import { DictHandler } from '@/utils'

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


const dict = await DictHandler('order_delivery_method,order_warehouse_info,order_logistics_company_client', { structure: 2 })

export { ACTION_STATUS, dict, ViewContext, headerSchema }
