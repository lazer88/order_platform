import { createContext } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { getDictInfo, showFileStringByLength } from '@/utils'
import Approval from '@/components/approval'
import Children from './children'
import { PContextProps } from './interface'
import { ObjectMapStructure } from '@/utils/dict.handler'
import  modules from './approve.module.scss';

interface DataType {
	id: number
	provinceName: string
	cityName: string
	areaName: string
	detailedAddress: string
}

const dict = await getDictInfo(
	'order_delivery_status,order_type,order_product_line,order_delivery_method,order_delivery_type,finance_invoice_type,order_trade_bill_trade_status',
	false,
	ObjectMapStructure
)

const PContext = createContext<Partial<PContextProps>>({})

export const detailsInfo = [
	{
		name: '发票类型',
		value: 'invoiceType',
		render: (val: any) => {
			return dict.finance_invoice_type[val?.['invoiceType']]
		}
	},
	{ name: '发票抬头', value: 'invoiceTitle' },
	{
		name: '纳税人识别号',
		value: 'taxpayerCode',
		render: (val: any) => {
			return showFileStringByLength(val?.['taxpayerCode'], 12)
		}
	},
	{ name: '收票人', value: 'ticketCollector' },
	{ name: '联系电话', value: 'contactPhone' },
	{ name: '收票邮箱', value: 'invoiceEmail' },
	{
		name: '收票地址',
		value: 'Address',
		render: (val: any) => {
			return `${val['provinceName'] ?? ''}${val['cityName'] ?? ''}${val['areaName'] ?? ''}${
				val['detailAddress'] ?? ''
			}`
		}
	}
]
export default function index() {
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	return (
		<Approval {...config} className={modules.approves}>
			<PContext.Provider value={{ ...config, onUpdateConfig: setConfig }}>
				<Children />
			</PContext.Provider>
		</Approval>
	)
}

export { PContext }
