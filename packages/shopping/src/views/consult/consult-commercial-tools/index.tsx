import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import TableRender, { TableRefProps } from "@/components/table-render"
import { BASE_PATH, toPath, stripPath, storageKey } from '@/const'
import { useEffect, useRef } from "react"
import { Columns, dict, properties, tabColumns } from "./config"
import { Button, Dropdown, MenuProps } from "@shared/deps/antd"
import { DownOutlined } from '@ant-design/icons'

import { useLocalStorageState, useSetState } from "@shared/deps/ahooks"
import { IProjectOpen } from "./interface"
import ProdectSelectDraw from './see'
import { consultCommercialToolPage } from "@/api/consult/commercial-tool"
import productRange from "../consult-technology/components/product-range"
import { useDispatch, useSelector } from "react-redux"
import { StoreState } from "@/store"
import { setUser, User } from "@/store/features/counter"
import { getConstultUserDetail } from "@/api/consult/technical"
import ReactBus from '@/utils/react-bus'

const Index: React.FC = () => {
	const { user } = useSelector((store: StoreState) => store.counter)
	const dispatch = useDispatch()
	const [userState, setUserState] = useLocalStorageState<User>(storageKey('shopping-user'))
	const { state: HistoryState } = useLocation() as { state: any }

    const form = useRef<TableRefProps>(null)
    const navigate: any = useNavigate()
    const [projectOpen, setProjectOpen] = useSetState<IProjectOpen>({ id: '', open: false, type: 'see' })

    const handleMenuClick: MenuProps['onClick'] = e => {
        navigate('/consult/consult-commercial-tools/add', { state: { type: e?.key } })
    }

    // 重置
	const onReset = () => {
		form?.current?.tableInit()
	}

    const menuProps = {
		items: [
			{
				label: <span>工程辅材咨询</span>,
				key: 8
				// icon: <UserOutlined />,
			},
			{
				label: <span>专用工具咨询</span>,
				key: 9
				// icon: <UserOutlined />,
			},
			{
				label: <span>备品备件咨询</span>,
				key: 10
				// icon: <UserOutlined />,
			}
		],
		onClick: handleMenuClick
	}
    const actions = [
		{
			type: 'html',
			children: (
				<Dropdown menu={menuProps} overlayClassName={'popcascc'} arrow placement="bottom">
					<Button type="primary">
						新建咨询单
						<DownOutlined />
					</Button>
				</Dropdown>
			)
		}
	]

    const onRequest = (values: Partial<{ creeateTime: string[]; categoryIdList: any }>) => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
			const { creeateTime, ...rest } = values
			const [timeStart, timeEnd] = creeateTime ?? []
			const params = {
				...rest,
				createdTimeFrom: timeStart ? new Date(timeStart)?.getTime() : null,
				createdTimeTo: timeEnd ? new Date(timeEnd)?.getTime() : null,
				categoryIdList: rest?.categoryIdList?.flat()
			}
            console.log(params);
            

            // resolve({ total: 1, records: [{
			// 	id: 11,
			// 	processInstanceId: 'e510cf47-f6b6-11f0-92df-4a2b4a865fe3',
            //     statusActionList: ["查看"]
            // }]})
			consultCommercialToolPage(params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	}

	useEffect(() => {
		
		if(!user?.mobile){
			getConstultUserDetail(user?.id ?? 0).then(({ data }) => {
				dispatch(setUser({ ...user, mobile: data?.mobile }))
				setUserState({ ...user, mobile: data?.mobile })
			})
		}

		if (HistoryState?.sysCRM) {
			setProjectOpen({
				open: true,
				 id: HistoryState?.id ?? 0,
				type: 'see'
			})
			ReactBus.$emit('update-sub-menu', { ...HistoryState, sysCRM: false })
		}

	}, [])
    
    return (
        <>
            <TableRender
                ref={form}
                query={{ properties, widgets: { productRange } }}
                columns={tabColumns({ setProjectOpen, onReset })}
                scroll={{ x: 3200 }}
                onRequest={onRequest}
                actions={actions}
            />
            {projectOpen?.open && (
                <ProdectSelectDraw
                    projectOpen={projectOpen}
                    setProjectOpen={setProjectOpen}
                ></ProdectSelectDraw>
            )}
        </>
    )
}

export default Index