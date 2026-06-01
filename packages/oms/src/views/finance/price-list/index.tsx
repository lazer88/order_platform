import useLocation from '@/hooks/use-location'
import React, { createContext, useEffect, useState } from '@shared/deps/react'
import { Tabs } from '@shared/deps/antd'
import BascPrice from './basc-price'
import AuthWrapper from '@/components/auth-wrapper'
import NoPer from '@/components/no-permission'
import PolicyPrice from './policy-price'
import DesignatedPrice from './designated-price'
import RebatePrice from './rebate-price'
import ReactBus from '@/utils/react-bus'

import { dict } from './config'
import tabStyle from '@/components/table-render/tabs/style.module.scss'

const Index = () => {
	const [activePane, setActivePane] = useState('')
	const { state } = useLocation()
	const tabsItems = [
		{
			label: '基准价',
			key: '1',
			children: (
				<AuthWrapper permissionId="/finance/price-list/basc-price" fillers={<NoPer />}>
					<BascPrice dict={dict} />
				</AuthWrapper>
			)
		},
		{
			label: '政策价',
			key: '2',
			children: (
				<AuthWrapper permissionId="/finance/price-list/policy-price" fillers={<NoPer />}>
					<PolicyPrice dict={dict} />
				</AuthWrapper>
			)
		},
		{
			label: '指定价',
			key: '3',
			children: (
				<AuthWrapper permissionId="/finance/price-list/designated-price" fillers={<NoPer />}>
					<DesignatedPrice dict={dict} />
				</AuthWrapper>
			)
		},
		{
			label: '返利价',
			key: '4',
			children: (
				<AuthWrapper permissionId="/finance/price-list/rebate-price" fillers={<NoPer />}>
					<RebatePrice dict={dict} />
				</AuthWrapper>
			)
		}
	]

	useEffect(() => {
		const tabKey = [1, 2, 3, 4].includes(Number(state?.tabKey)) ? state?.tabKey : '1'
		setActivePane(tabKey)
	}, [])

	const changeTab = (key: string) => {
		setActivePane(key)
		ReactBus.$emit('update-sub-menu', {
			...(state ?? {}),
			tabKey: key
		})
	}

	return (
		<div className={tabStyle.tabs}>
			<Tabs
				destroyInactiveTabPane
				className="tabs-not-top"
				activeKey={activePane}
				onChange={(key: string) => changeTab(key)}
				items={tabsItems}
			></Tabs>
		</div>
	)
}

export default Index
