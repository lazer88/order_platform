import React, { createContext } from '@shared/deps/react'
import { SetState, useSetState } from '@shared/deps/ahooks'
import Approval, { FCP as AFCP } from '@/components/approval'
import Children from './components/children'
// import { PContextProps } from '@/views/approval/finance-price-application/view/interface'
import { Drawer } from '@shared/deps/antd'
import { MyDrawerProps, PContextProps, TShowType } from '../interface'
interface Iprops {
	drawerConfig?: MyDrawerProps
	setDrawerConfig?: SetState<MyDrawerProps>
	state: TShowType
	getPageList?: () => void
}
const Index: React.FC<Iprops> = props => {
	const { drawerConfig, setDrawerConfig, getPageList, state } = props
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	return (
		<Drawer {...drawerConfig} maskClosable={false} onClose={() => setDrawerConfig?.({ open: false })}>
			<div>
				<Approval {...config} {...state} isDrawer>
					{drawerConfig?.open && (
						<Children
							{...props}
							onUpdateConfig={setConfig}
							setDrawerConfig={setDrawerConfig}
							getPageList={getPageList}
							{...state}
						/>
					)}
				</Approval>
			</div>
		</Drawer>
	)
}

export default Index
