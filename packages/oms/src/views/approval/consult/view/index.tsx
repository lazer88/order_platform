import React, { useImperativeHandle } from '@shared/deps/react'
import { Columns, Locations } from '../../interface'
import { useLocation } from 'react-router-dom'
import ConsultOrderPriceChannelSubmit from '../consult-order-price-channel-submit'
import ConsultTechnology from '../consult-technology'
import CunsultOrderPriceSubmit from '@/views/consult/consult-price/common/approval'
import ConsultHvac from '../consult-hvac'
import ConsultSkuApply from '@shared/src/views/consult-sku/view'
import ConsultSkuApplyApproval from '@shared/src/views/consult-sku/approval'
interface myColumns extends Columns {
	ref?: any
}
const Index: React.FC<Partial<myColumns>> = React.forwardRef((props, ref) => {
	console.log(props)

	const { state: HistoryState } = useLocation() as Locations
	const viewObj: Record<string, JSX.Element> = {
		consult_order_price_channel_submit: (
			<CunsultOrderPriceSubmit
				{...props}
				tabType={(props.processInstanceName?.indexOf('WL') as number) > -1 ? 'coded' : 'device'}
			></CunsultOrderPriceSubmit>
		),
		consult_order_price_submit: (
			<CunsultOrderPriceSubmit
				{...props}
				tabType={(props.processInstanceName?.indexOf('WL') as number) > -1 ? 'coded' : 'device'}
			></CunsultOrderPriceSubmit>
		),
		consult_order_price_wbm_submit: <CunsultOrderPriceSubmit {...props} tabType={'uncoded'} />,
		consult_order_price_wbm_channel_submit: <CunsultOrderPriceSubmit {...props} tabType={'uncoded'} />,
		// consult_technology: <ConsultTechnology></ConsultTechnology>
		consult_hvac_design: <ConsultHvac {...props} id={props.businessKey} />,
		consult_sku_code_apply:
			props?.status == 1 ? (
				<ConsultSkuApplyApproval
					{...props}
					id={props?.businessKey}
					showType={'approval'}
					system={'oms'}
				></ConsultSkuApplyApproval>
			) : (
				<ConsultSkuApply {...props} id={props?.businessKey} showType={'see'} system={'oms'}></ConsultSkuApply>
			)
	}
	return <>{viewObj[props?.processKey!]}</>
})
export default Index
