import { ColumnsHandlerProps } from './interface'
import { Form, Input, Popover, Radio, Space, Typography } from '@shared/deps/antd'
import { dict } from '../../config'
import Template from '@/components/template'

const columnsFactory: ColumnsHandlerProps = config => {
	const { id = '' } = config
	return [
		{
			title: '物流公司',
			dataIndex: 'logisticsCompany',
			render: value => {
				return dict.order_logistics_company?.[value]
			}
		},
		{
			title: '类型',
			dataIndex: 'type',
			render: value => {
				return dict.order_delivery_less_than_carload_type?.[value]
			}
		},
		{
			title: '报价（元）',
			dataIndex: 'quotation'
		},
		{
			title: '时效（天）',
			dataIndex: 'validity'
		},
		{
			title: '备注',
			dataIndex: 'notes'
		},
		{
			title: '付款方式',
			dataIndex: 'paymentMethod',
			render: value => {
				const PAYMENT_METHOD_ENUM: Record<string, string> = {
					1: '现付',
					2: '到付'
				}
				return PAYMENT_METHOD_ENUM?.[value]
			}
		},
		{
			title: '销司备注',
			dataIndex: 'salesCompanyNotes',
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		}
	]
}

export { columnsFactory }
