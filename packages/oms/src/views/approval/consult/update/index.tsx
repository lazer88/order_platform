import useLocation from '@/hooks/use-location'
import React, { useImperativeHandle } from '@shared/deps/react'
import { Columns, Locations } from '../../interface'

import ConsultOrderPriceChannelSubmit from '../consult-order-price-channel-submit'
import ConsultTechnology from '../consult-technology'
import CunsultOrderPriceSubmit from '@/views/consult/consult-price/common/approval'

interface myColumns extends Columns {
	ref?: any
}
const Index: React.FC<Partial<myColumns>> = React.forwardRef((props, ref) => {
	console.log('props', props)
    const { state: HistoryState } = useLocation() as Locations
    const viewObj: Record<string, JSX.Element> = {
		consult_order_price_channel_submit: <ConsultOrderPriceChannelSubmit ></ConsultOrderPriceChannelSubmit>,
        consult_order_price_submit: <CunsultOrderPriceSubmit {...props} tabType={props.processInstanceName?.indexOf('WL') as number > -1 ? 'coded' : 'device'} />,
        consult_order_price_wbm_submit: <CunsultOrderPriceSubmit {...props} tabType={'uncoded'}  />,
		consult_order_price_wbm_channel_submit: <CunsultOrderPriceSubmit {...props} tabType={'uncoded'}  />,
        // consult_technology: <ConsultTechnology></ConsultTechnology>
	}
	return <>{viewObj[props?.processKey!]}</>
})
export default Index
