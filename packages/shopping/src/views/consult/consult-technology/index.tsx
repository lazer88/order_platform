import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath, storageKey } from '@/const'
import TableRender, { TableRefProps } from '@/components/table-render'
import { Columns, dict, properties, tabColumns } from './config'
import { useLocalStorageState, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { IDetailValue, IOtherDrawer, IProjectOpen } from './product-selection/interface'
import { IApprovalView, ISelectData } from './interface'
import { batchEvaluation, consultTechnologyPage, getConstultUserDetail, singleEvaluation } from '@/api/consult/technical'
import { Button, Dropdown, MenuProps } from '@shared/deps/antd'
import { DownOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import ProdectSelectDraw from './product-selection/see'
import OtherDraw from './other/see'
import ConsultTechnology from '@/views/approval/consult/consult-technology'
import ConsultTechnologyInner from '@/views/approval/consult/consult-technology-inner'

import { useDispatch, useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { setUser, User } from '@/store/features/counter'
import RateModal, { RateModalProps } from './components/rate-modal'
import ProductRange from './components/product-range'
import { message } from 'antd/lib'
import { showEvaluationDom } from '@shared/src/views/consult-technology/config'
import { getBtnJurisdiction } from '@/utils'

type cationList = {
	id: number
	key: number
	level: number
	name: string
	parentId: number
	children: cationList[]
}

const Index: React.FC = () => {
	const { user } = useSelector((store: StoreState) => store.counter)
	const dispatch = useDispatch()
	const [userState, setUserState] = useLocalStorageState<User>(storageKey('shopping-user'))
	const navigate: any = useNavigate()
	const form = useRef<TableRefProps>(null)
	const [projectOpen, setProjectOpen] = useSetState<IProjectOpen>({ open: false, detailValue: null, type: 'see' })
	const [otherDrawer, setOtherDrawer] = useSetState<IOtherDrawer>({ open: false, id: 0, processInstanceId: '' })
	// 重置
	const onReset = () => {
		form?.current?.tableInit()
	}
	const [approvalView, setApprovalView] = useSetState<IApprovalView>({
		open: false,
		onUpdated: onReset,
		onClose: () => setApprovalView({ open: false })
	})

	const [selectData, setSelectData] = useSetState<Partial<ISelectData>>({
		selectedRowKeys: [],
		selectedRows: []
	})

	const onRowSelect = useMemoizedFn((selectedRowKeys: React.Key[], selectedRows: Columns[]) => {
		setSelectData({ selectedRowKeys, selectedRows })
	})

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
			consultTechnologyPage(params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	}

	const handleMenuClick: MenuProps['onClick'] = e => {
		navigate(toPath('/consult/consult-technology/add'), { state: { type: e?.key } })
	}

	useEffect(() => {
		if (!user?.mobile) {
			getConstultUserDetail(user?.id ?? 0).then(({ data }) => {
				dispatch(setUser({ ...user, mobile: data?.mobile }))
				setUserState({ ...user, mobile: data?.mobile })
			})
		}
	}, [])

	const menuProps = {
		items: [
			{
				label: <span>非标产品选型咨询</span>,
				key: 'productSelection'
				// icon: <UserOutlined />,
			},
			{
				label: <span>技术咨询</span>,
				key: 'other'
				// icon: <UserOutlined />,
			}
		],
		onClick: handleMenuClick
	}

	const isHasSelect = useMemo(() => {
		const isHasSelect =
			selectData?.selectedRows && selectData?.selectedRows?.length > 0 && selectData?.selectedRows?.findIndex(v => v?.statusActionList?.includes('服务评价')) > -1
		return isHasSelect
	}, [selectData?.selectedRows, selectData?.selectedRows])

	const [rateModalData, setRateModalData] = useSetState<RateModalProps>({
		title: '服务评价',
		onCancel: () => {
			setRateModalData({
				visible: false
			})
		},
		visible: false
	})

	const successEvaluation = () => {
		message.success('评价成功')
		setRateModalData({
			visible: false
		})
		onReset()
	}

	const openSingleEvaluation = (consultTechnologyId?: number) => {
		setRateModalData({
			visible: true,
			title: '服务评价',
			type: 'single',
			consultTechnologyId,
			onConfirm: (value) => {
				singleEvaluation(value).then(({ data }) => {
					if(data){
						successEvaluation()
					}
				})
			},
			width: 450
		})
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
		},
		{
			type: 'html',
			children: (
				<>
					{
						showEvaluationDom && isHasSelect && getBtnJurisdiction('/consult/consult-technology/evaluation') ?
							<Button
								type='primary'
								onClick={() => {
									setRateModalData({
										visible: true,
										title: '批量服务评价',
										type: 'multiple',
										consultList: selectData?.selectedRows?.filter(item => item?.statusActionList?.includes('服务评价')),
										width: 750,
										onConfirm: (value) => {
											batchEvaluation(value).then(({ data }) => {
												if(data){
													successEvaluation()
												}
											})
										},
									})
								}}>
								批量服务评价
							</Button>
							:
							<></>
					}
				</>
			)
		}
	]

	const productRange = (props: any) => {
		return <ProductRange {...props} />
	}

	return (
		<>
			<TableRender
				ref={form}
				query={{ properties, widgets: { productRange } }}
				columns={tabColumns({ setProjectOpen, setOtherDrawer, onReset, setApprovalView, openSingleEvaluation })}
				scroll={{ x: 3200 }}
				onRequest={onRequest}
				actions={actions}
				rowSelection={{ type: 'checkbox', selectedRowKeys: selectData.selectedRowKeys, onChange: onRowSelect }}
				onQueryChange={() => {
					setSelectData({ selectedRowKeys: [], selectedRows: [] })
				}}
			/>
			{projectOpen?.open && (
				<ProdectSelectDraw
					projectOpen={projectOpen}
					setProjectOpen={setProjectOpen}
					dict={dict}
					onReset={onReset}
				></ProdectSelectDraw>
			)}
			{otherDrawer?.open && <OtherDraw otherDrawer={otherDrawer} setOtherDrawer={setOtherDrawer} dict={dict} onReset={onReset}/>}
			{approvalView?.open && <>
				{
					approvalView?.innerProcessInstanceId ? <ConsultTechnologyInner {...approvalView}></ConsultTechnologyInner> : <ConsultTechnology {...approvalView}></ConsultTechnology>
				}
			</>}
			<RateModal {...rateModalData}></RateModal>
		</>
	)
}

export default Index
