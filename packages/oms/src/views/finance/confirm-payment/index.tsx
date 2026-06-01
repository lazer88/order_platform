import useLocation from '@/hooks/use-location'
import { Tabs } from '@shared/deps/antd'
import { useEffect, useMemo, useState } from '@shared/deps/react'

import ReactBus from '@/utils/react-bus'
import { useSearchParams } from 'react-router-dom'
import { getBtnJurisdiction } from '@/utils/common'
import { CONFIRM_PAYMENT_APPLY_PERMISSION } from './apply/config'
import { CONFIRM_PAYMENT_STATEMENT_PERMISSION } from './statement/config'
import ConfirmPaymentStatement from './statement'
import ConfirmPaymentApply from './apply'
import tabStyle from '@/components/table-render/tabs/style.module.scss'
import { useMemoizedFn } from '@shared/deps/ahooks'
const ConfirmPayment = () => {
	const { state }: any = useLocation()
	const [search, setSearch] = useSearchParams()

	const busTabs = useMemo(() => {
		return [
			...(getBtnJurisdiction(CONFIRM_PAYMENT_APPLY_PERMISSION.PAGE)
				? [
						{
							label: '认款申请',
							key: '1',
							children: <ConfirmPaymentApply />
						}
				  ]
				: []),
			...(getBtnJurisdiction(CONFIRM_PAYMENT_STATEMENT_PERMISSION.PAGE)
				? [
						{
							label: '流水清单',
							key: '2',
							children: <ConfirmPaymentStatement />
						}
				  ]
				: [])
		]
	}, [])

	const [activePane, setActivePane] = useState(state?.tabKey || busTabs[0]?.key || '1')

	const onChangePane = useMemoizedFn((e: string) => {
		setActivePane(e)
		ReactBus.$emit('update-sub-menu', {
			...(state ?? {}),
			tabKey: e
		})
	})

	useEffect(() => {
		setActivePane(state?.tabKey)
	}, [])

	return (
		<div className={tabStyle.tabs}>
			<Tabs
				destroyInactiveTabPane
				items={busTabs}
				activeKey={activePane}
				onChange={(key: string) => onChangePane(key)}
			></Tabs>
		</div>
	)
}

export default ConfirmPayment
