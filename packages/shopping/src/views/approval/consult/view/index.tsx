import React, { useImperativeHandle } from '@shared/deps/react'
import { Columns, Locations } from '../../interface'
import { useLocation } from 'react-router-dom'
// import ConsultOrderPriceChannelSubmit from '../consult-order-price-submit'
import ConsultTechnology from '../consult-technology'
import CunsultOrderPriceSubmit from '@/views/consult/consult-price/common/approval'
import ConsultHvac from '../consult-hvac'

interface myColumns extends Columns {
	ref?: any
}
const Index: React.FC<Partial<myColumns>> = React.forwardRef((props, ref) => {
    const { state: HistoryState } = useLocation() as Locations
    console.log('props', HistoryState, HistoryState?.processInstanceName?.indexOf('WL'))
    const viewObj: Record<string, JSX.Element> = {
		consult_order_price_channel_submit: <CunsultOrderPriceSubmit {...HistoryState as any} tabType={HistoryState?.processInstanceName?.indexOf('WL') as number >-1? 'coded': 'device'}></CunsultOrderPriceSubmit>,
		consult_order_price_submit: <CunsultOrderPriceSubmit {...HistoryState as any} tabType={HistoryState?.processInstanceName?.indexOf('WL') as number >-1? 'coded': 'device'}></CunsultOrderPriceSubmit>,
		consult_order_price_wbm_submit: <CunsultOrderPriceSubmit {...HistoryState as any} tabType={'uncoded'} ></CunsultOrderPriceSubmit>,
        consult_order_price_wbm_channel_submit: <CunsultOrderPriceSubmit {...HistoryState} tabType={'uncoded'}  />,
        // consult_technology: <ConsultTechnology></ConsultTechnology>
        consult_hvac_design: <ConsultHvac {...HistoryState} id={ HistoryState?.businessKey} />
	}
	return <>{viewObj[HistoryState?.processKey!]}</>
})
export default Index
