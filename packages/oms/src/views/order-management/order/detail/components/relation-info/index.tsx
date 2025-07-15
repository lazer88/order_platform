import { useEffect, useState } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { getOrderLinkOppty, getSecondOrderLinkOppty } from '@/api/order-management/order/order-detail'
import NoData from '@/components/no-data'
import { useBoolean } from '@/hooks'
import { Spin } from '@shared/deps/antd'
import { FormDatas, relateColumns } from '@/views/approval/order-info/view/approve/const'
import PrintModal from '@/views/approval/order-info/view/approve/print-modal'

type props = {
	id: number
	orderType: number
	isSecondOrder: boolean
}
export default function index(props: props) {
	const { id, orderType, isSecondOrder } = props
	const [oppData, setOppData] = useSetState<any>({})
	const [loading, onLoading] = useBoolean(false)
	const [printVisible, setPrintVisible] = useState(false)
	
	useEffect(() => {
		if (id) {
			init()
		}
	}, [id])
	const init = () => {
		onLoading.on()
		const api = isSecondOrder ? getSecondOrderLinkOppty : getOrderLinkOppty
		api(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setOppData(data)
					onLoading.off()
				}
			})
			.finally(() => {
				onLoading.off()
			})
	}
	const getPrintFile =()=>{
		setPrintVisible(true)
	}
	return (
		<>
			{loading ? (
				<div style={{ width: '100%', textAlign: 'center', marginTop: '80px' }}>
					<Spin size="large" />
				</div>
			) : oppData?.id ? (
				<FormDatas columns={relateColumns(oppData, props?.id, orderType, isSecondOrder, false, getPrintFile)} datas={oppData} />
			) : (
				<NoData style={{ height: '400px' }}></NoData>
			)}
			{printVisible && (
				<PrintModal visible={printVisible} orderId={id} onClose={() => setPrintVisible(false)} />
			)}
		</>
	)
}
