import TitleBar from '@/components/title-bar'
import { FormDetail } from '@/views/auth-management/common-components/form-detail'
import React, { useEffect, useMemo } from '@shared/deps/react'
import { useBoolean } from '@/hooks'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import Drawer, { DrawerProps } from '@/components/drawer'
import { SetState } from '@shared/deps/ahooks'
import { MyDrawerProps, TShowType } from '..'
import modules from './index.module.scss'
import Approval from '../../../components/approval'
import Children from './children'
import { Button, Form, Input, message, Modal, ModalProps } from '@shared/deps/antd'
import { assignReceiveOrder, receiveConsultOrder, rejectConsult } from '@/api/consult/order'
import ResultModal, { ModuleProps } from '@/views/auth-management/common-components/result-modal'
import { DictHandler, getBtnJurisdiction } from '@/utils'
import AssignModal from '@/views/consult/components/assign-modal'
import { listOrgUserTree } from '@/api/approval'
import store from '@/store'
import { fixData, listHandle, ListProps } from './config'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { getConsultPermission } from '../config'
export interface Iprops {
	drawerConfig?: MyDrawerProps
	setDrawerConfig: SetState<MyDrawerProps>
	state: TShowType
	getPageList?: () => void
}
export interface MyModuleProps extends ModuleProps {
	orgList?: Partial<ListProps>[]
	enterForm?: (e: any) => void
}
const dict = await DictHandler('consult_order_delivery_and_price_assign_orgs', {
	structure: ObjectMapStructure
})
export default function index({ drawerConfig, setDrawerConfig, state, getPageList }: Iprops) {
	// const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	const { user } = store.getState()?.counter
	const [form] = Form.useForm()
	const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})
	const [rejectModalConfig, setRejectModalConfig] = useSetState<ModuleProps>({})
	const [assignModal, setAssignModal] = useSetState<MyModuleProps>({
		title: '选择咨询单接单人',
		orgList: [],
		open: false
	})
	const [loading, setLoading] = useBoolean(false)
	const receiveOrder = useMemoizedFn(async (assign?: number) => {
		setLoading.on()
		try {
			let res: any
			if (assign) {
				res = await assignReceiveOrder({ deliveryIdList: [state.id], assign })
			} else {
				res = await receiveConsultOrder({ deliveryIdList: [state.id] })
			}
			setLoading.off()
			console.log(res.data.failConsultList)
			if (res.data.failConsultList && res.data.failConsultList?.length) {
				setResultModalConfig({
					title: '接单失败',
					open: true,
					closeButtonProps: { show: false },
					contTxt: {
						title: assign ? '指派他人接单失败' : '接单失败',
						txt: `以下咨询单${assign ? '指派他人' : ''}接单失败`,
						warn: '操作失败，请检查！',
						columns: [
							{
								title: '咨询单号',
								dataIndex: 'consultCode'
							},
							{
								title: '错误原因',
								dataIndex: 'failReason'
							}
						],
						list: res.data.failConsultList
					}
				})
			} else {
				message.success(`${assign ? '指派他人' : ''}接单成功!`)
				getPageList && getPageList()
				setDrawerConfig({ open: false })
			}
		} catch (error) {
			console.log(error)

			setLoading.off()
		}
	})
	// 查看的情况下有两种按钮情况 接单、关闭 （审批在审批组件）
	const [receiveBtn, assginBtn, rejectBtn] = useMemo(() => {
		console.log('state', state)
		return [
			getBtnJurisdiction(getConsultPermission('futures').RECEIVE) &&
			drawerConfig?.statusActionList &&
			drawerConfig?.statusActionList?.findIndex(v => v == '接单') > -1,
			getBtnJurisdiction(getConsultPermission('futures').ASSGIN) && state?.status === 124,
			getBtnJurisdiction(getConsultPermission('futures').REJECT) && state?.status === 124
		]
	}, [])
	const assginOrgUser = () => {
		listOrgUserTree({
			orgQueryType: 1,
			userQueryType: 1,
			appointOrgId: user?.rootOrgId,
			appointPostCodeList: [17, 19]
		}).then(({ data }) => {
			const list: ListProps[] = []
			let keys = Object.keys(dict?.consult_order_delivery_and_price_assign_orgs ?? [])
			console.log(listHandle(data, keys))

			// const list = listHandle(data)
			console.log('人员团', listHandle(data, keys))
			setAssignModal({ open: true, orgList: listHandle(data, keys)?.[0]?.children ?? [] })
		})
	}
	const rejectFn = useMemoizedFn(() => {
		form.validateFields().then(async data => {
			console.log('获取驳回信息', data)
			let res: any = await rejectConsult({
				actionName: '驳回',
				actionType: 2,
				consultId: state?.id,
				content: data?.rejectTxt
			})
			message.success('驳回成功')
			setRejectModalConfig({ open: false })
			setDrawerConfig({ open: false })
			getPageList && getPageList()
		})
	})
	const foot = useMemo(() => {
		return (
			<div className="footer-center" style={{ padding: '4px' }}>
				{receiveBtn && (
					<>
						<Button type="primary" ghost onClick={() => setDrawerConfig({ open: false })}>
							取消
						</Button>
					</>
				)}
				{rejectBtn && (
					<Button
						danger
						onClick={() => {
							setRejectModalConfig({
								open: true,
								title: '驳回给用户'
							})
						}}
						loading={loading}
					>
						驳回
					</Button>
				)}
				{assginBtn && (
					<Button type="primary" onClick={assginOrgUser} loading={loading}>
						指派他人接单
					</Button>
				)}
				<Button
					type="primary"
					onClick={() => {
						receiveBtn ? receiveOrder() : setDrawerConfig({ open: false })
					}}
					loading={loading}
				>
					{receiveBtn ? '接单' : '关闭'}
				</Button>
			</div>
		)
	}, [drawerConfig?.open, loading])
	return (
		<>
			<Drawer {...drawerConfig} maskClosable={false} onClose={() => setDrawerConfig({ open: false })} footer={foot}>
				{drawerConfig?.open && <Children setDrawerConfig={setDrawerConfig} state={state} />}
			</Drawer>
			<ResultModal
				{...resultModalConfig}
				onOk={() => {
					setResultModalConfig({ open: false })
					setDrawerConfig({ open: false })
					getPageList && getPageList()
				}}
			></ResultModal>
			<AssignModal
				{...assignModal}
				enterForm={res => {
					console.log('获得指派人ID', res)
					setAssignModal({ open: false })
					receiveOrder(res?.assign)
				}}
				onCancel={() => {
					setAssignModal({ open: false })
				}}
			></AssignModal>
			<Modal
				{...rejectModalConfig}
				onOk={rejectFn}
				onCancel={() => setRejectModalConfig({ open: false })}
				width={500}
			>
				<Form form={form}>
					<Form.Item
						name={'rejectTxt'}
						label="驳回意见"
						rules={[
							{
								required: true
							}
						]}
					>
						<Input.TextArea
							rows={4}
							placeholder="请输入驳回意见（不超过300字）"
							maxLength={300}
						></Input.TextArea>
					</Form.Item>
				</Form>
			</Modal>
		</>
	)
}
