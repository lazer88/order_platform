import { Columns, ColumnsFactoryConfig } from './interface'
import { dict } from '../../config'
import { ColumnsType } from '@shared/deps/antd'
import { getPaymentAccount } from '@/api/send-out-goods/redelivery-application'
import { Columns as PaymentAccountColumns } from '../../../../redelivery-application/view/components/payment-account-info/interface'
import Template from '@/components/template'
import { Popover, Typography } from '@shared/deps/antd'

const paymentMethodOptions: Record<string, string> = {
	1: '现付',
	2: '到付'
}

const getPaymentAccountHandler = () => {
	return new Promise<Partial<PaymentAccountColumns>[] | undefined>(resolve => {
		getPaymentAccount(2)
			.then(({ data }) => {
				resolve(data)
			})
			.catch(() => resolve([]))
	})
}

const paymentAccountList = await getPaymentAccountHandler()

const paymentAccountInfo = paymentAccountList?.reduce<Record<string, string | undefined>>((page, item) => {
	const { id = '', account } = item
	return { ...page, [id]: account }
}, {})

const columnsFactory: (config: ColumnsFactoryConfig) => ColumnsType<Partial<Columns>> = config => {
	const { onView } = config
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
			render: (value, record, index) => {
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
			dataIndex: 'notes',
			render: value => {
				return value ?? '--'
			}
		},
		{
			title: '付款方式',
			dataIndex: 'paymentMethod',
			render: value => {
				return paymentMethodOptions[value] ?? '--'
			}
		},
		{
			title: '销司备注',
			dataIndex: 'salesCompanyNotes',
			render: value => {
				return value || '--'
			}
		},
		{
			title: '物流单号',
			dataIndex: 'logisticsNumber',
			ellipsis: {
				showTitle: true
			},
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value ?? '--'}
					</Popover>
				)
			}
		},
		{
			title: '物流公司对公打款账号',
			dataIndex: 'paymentAccountId',
			render: value => {
				return (
					<Template open={!!value} fillers={'--'}>
						<Typography.Link onClick={() => onView?.(value)}>{paymentAccountInfo?.[value]}</Typography.Link>
					</Template>
				)
			}
		}
	]
}

export { paymentAccountList, columnsFactory }
