import useLocation from '@/hooks/use-location'
import React, { useRef } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'

import { Locations, State } from './interface'
import { FormInstance } from '@/components/form-render'
import Cerate from '../create'
import { message, Space, Spin } from '@shared/deps/antd'
import { DELIVERY_TYPE } from '../create/components/receive-info-select/modal/config'
import { getRedeliveryApplicationInfoValues } from './utils'
import ReactBus from '@/utils/react-bus'

const Index: React.FC = () => {
	const form = useRef<FormInstance>(null)
	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({ loading: true })

	const onAsyncInit = useMemoizedFn(() => {
		return new Promise<DELIVERY_TYPE>(resolve => {
			const { id, businessKey } = History ?? {}
			getRedeliveryApplicationInfoValues(businessKey ?? id)
				.then(values => {
					const { SMALL_WAREHOUSE } = DELIVERY_TYPE
					const { deliveryType = SMALL_WAREHOUSE, latestCommodityInfo, qtyErs } = values
					const history = {
						...History,
						latestCommodityInfo
					}
					if (qtyErs?.length) {
						message.warning(<Space direction="vertical">{qtyErs}</Space>)
					}
					ReactBus.$emit('update-sub-menu', history)
					form.current?.setValues(values)
					resolve(deliveryType)
				})
				.finally(() => {
					setState({ loading: false })
				})
		})
	})

	return (
		<Spin spinning={state.loading}>
			<Cerate ref={form} onAsyncInit={onAsyncInit} />
		</Spin>
	)
}

export default Index
