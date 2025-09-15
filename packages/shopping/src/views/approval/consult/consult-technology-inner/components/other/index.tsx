import { useSetState } from '@shared/deps/ahooks'
// import Approval from '@/components/approval'
// import Approval from '../approval'
import Children from "./children"
import Drawer, { DrawerProps } from '@/components/drawer'
import { PContextProps } from "../interface"
import Approval from '../../../consult-technology/components/approval'

export type TShowType = { id: number; processInstanceId?: string; showType: string; consultType?: number }

export interface MyDrawerProps extends DrawerProps {
	type: number
	state: TShowType //see 是查看，receive 是接单， approve 是审批
	loading?: boolean
	statusActionList?: string[]
}

interface Iprops {
	otherDrawer: MyDrawerProps
	setOtherDrawer: any
	state: TShowType
	getPageList: Function
	todoTasks?: any
}
export default function index(props: Iprops) {
	const { otherDrawer, setOtherDrawer, state, getPageList, todoTasks } = props
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	return (
		<>
			<Drawer
				width={1232}
				open={otherDrawer.open}
				title={otherDrawer.type == 1 ? '查看' : '审批'}
				footer={null}
				onClose={() => setOtherDrawer({ open: false })}
			>
				{otherDrawer.open &&
					<Approval {...config} 
					drawerState={{
						id: state?.id,
						processInstanceId: state?.processInstanceId,
						showType: otherDrawer.type == 1 ? 'see' : 'approve',
						todoTasks: todoTasks
					}}
					>
						<Children onUpdateConfig={setConfig} otherDrawer={otherDrawer} state={state} setOtherDrawer={setOtherDrawer} getPageList={getPageList} />
					</Approval>
				}
			</Drawer>
		</>
	)
}

