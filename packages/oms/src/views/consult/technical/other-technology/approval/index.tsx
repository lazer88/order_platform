import { useSetState } from '@shared/deps/ahooks'
// import Approval from '@/components/approval'
import Approval from '@/views/consult/components/approval'
// import { PContextProps, } from '../detail/config'
import Children from "../detail/children"
import { MyDrawerProps } from '../..'
import Drawer from '@/components/drawer'
import { TShowType } from "@/views/consult/consult-order/futures"
import { useEffect } from '@shared/deps/react'
import { SetState } from '@shared/deps/ahooks'
import { PContextProps } from '@shared/src/views/consult-technology/product-selection/interface'


interface Iprops {
	otherDrawer: MyDrawerProps
	setOtherDrawer: SetState<MyDrawerProps>
	state: TShowType
	getPageList: Function
}
export default function index(props: Iprops) {
	const { otherDrawer, setOtherDrawer, state, getPageList } = props
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	return (
		<>
			<Drawer
				width={1232}
				open={otherDrawer.open}
				title={otherDrawer.type == 1 ? '查看' : '审批'}
				footer={null}
				maskClosable={false}
				onClose={() => setOtherDrawer({ open: false })}
			>
				{otherDrawer.open &&
					<Approval {...config}
						drawerState={{
							id: state?.id,
							processInstanceId: state?.processInstanceId,
							showType: otherDrawer.type == 1 ? 'see' : 'approve'
						}}
					>
						<Children onUpdateConfig={setConfig} otherDrawer={otherDrawer} state={state} setOtherDrawer={setOtherDrawer} getPageList={getPageList} />
					</Approval>
				}
			</Drawer>
		</>
	)
}

