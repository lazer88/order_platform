import { useEffect } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { getOrderInvoiceInfo } from '@/api/order-management/order/order-detail'
import { getDictInfo } from '@/utils'
import { useBoolean } from '@/hooks'
import { Spin } from '@shared/deps/antd'
import NoData from '@/components/no-data'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { FormDatas, getInvoiceColumns } from '@/views/approval/order-info/view/approve/const'

type props = {
	id: number
}
const dict = await getDictInfo('finance_invoice_type,', false, ObjectMapStructure)
export default function index(props: props) {
	const { id } = props
	const [loading, onLoading] = useBoolean(false)
	const [invoiceData, setInvoiceData] = useSetState<any>({})

	useEffect(() => {
		init()
	}, [id])
	const init = () => {
		onLoading.on()
		getOrderInvoiceInfo(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setInvoiceData(data)
					onLoading.off()
				}
			})
			.finally(() => {
				onLoading.off()
			})
	}

	return (
		<>
			<>
				{loading ? (
					<div style={{ width: '100%', textAlign: 'center', marginTop: '80px' }}>
						<Spin size="large" />
					</div>
				) : invoiceData?.id ? (
					<FormDatas columns={getInvoiceColumns(dict)} datas={invoiceData} />
				) : (
					<NoData style={{ height: '400px' }}></NoData>
				)}
			</>
		</>
	)
}
