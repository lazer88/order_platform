import React, { useEffect, useMemo, useRef } from '@shared/deps/react'
import Drawer, { DrawerProps } from '@/components/drawer'
import { Button, Form, Input, message, Modal } from '@shared/deps/antd'
import { useBoolean } from '@/hooks'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { SetState } from '@shared/deps/ahooks'
import ResultModal, { ModuleProps } from '@/views/auth-management/common-components/result-modal'
import {
	assignReceiveOrder,
	receiveConsultOrder,
	rejectConsult,
	secondOrderConsultAdjustPriceSubmit
} from '@/api/consult/order'
import { MyDrawerProps, TShowType } from '..'
import { DictHandler, getBtnJurisdiction } from '@/utils'
import { getConsultPermission } from '../config'
import Children from './children'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { listOrgUserTree } from '@/api/approval'
import store from '@/store'
import { listHandle, ListProps } from '../detail/config'
import { MyModuleProps } from '../detail'
import AssignModal from '@/views/consult/components/assign-modal'

export interface Iprops {
	drawerConfig?: MyDrawerProps
	setDrawerConfig: SetState<MyDrawerProps>
	state: TShowType
	showTablePrice?: boolean
	getPageList?: () => void
}
const dict = await DictHandler('consult_order_erlei_order_assign_orgs', {
	structure: ObjectMapStructure
})
export default function index({ drawerConfig, setDrawerConfig, state, showTablePrice = true, getPageList }: Iprops) {
	const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})
	const { user } = store.getState()?.counter
	const [form] = Form.useForm()
	const [loading, setLoading] = useBoolean(false)
	const ref = useRef<any>()
	const [rejectModalConfig, setRejectModalConfig] = useSetState<ModuleProps>({})
	const [assignModal, setAssignModal] = useSetState<MyModuleProps>({
		title: '选择咨询单接单人',
		orgList: [],
		open: false
	})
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
		return [
			getBtnJurisdiction(getConsultPermission('erlei').RECEIVE) &&
			drawerConfig?.statusActionList &&
			drawerConfig?.statusActionList?.findIndex(v => v == '接单') > -1,
			getBtnJurisdiction(getConsultPermission('erlei').ASSGIN) && state?.status === 124,
			getBtnJurisdiction(getConsultPermission('erlei').REJECT) && state?.status === 124
		]
	}, [])
	const assginOrgUser = () => {
		console.log('弹窗指派接单人')
		listOrgUserTree({
			orgQueryType: 1,
			userQueryType: 1,
			appointOrgId: user?.rootOrgId,
			appointPostCodeList: [17, 19]
		}).then(({ data }) => {
			const list: ListProps[] = []
			// Object.keys(dict?.consult_order_erlei_order_assign_orgs ?? [])?.map(v => {
			// 	list.push(...listHandle(data, Number(v)))
			// })
			let keys = Object.keys(dict?.consult_order_erlei_order_assign_orgs ?? [])

			// const list = listHandle(data)
			console.log('人员团', list)
			setAssignModal({ open: true, orgList: listHandle(data, keys)?.[0]?.children ?? [] })
		})
	}
	const foot = useMemo(() => {
		return (
			<div className="footer-center" style={{ padding: '4px' }}>
				<>
					{receiveBtn && (
						<Button type="primary" ghost onClick={() => setDrawerConfig({ open: false })}>
							取消
						</Button>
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
						ghost={receiveBtn ? false : true}
						loading={loading}
					>
						{receiveBtn ? '接单' : '关闭'}
					</Button>
					{state.showType == 'adjust' && (
						<Button
							type="primary"
							onClick={async () => {
								console.log('提交调整的价格数据', ref)
								let res = await ref?.current?.getProductFormData()
								console.log('res', res)
								await secondOrderConsultAdjustPriceSubmit({
									deliveryConsultId: state?.id,
									replyId: ref?.current?.replyId,
									requestValidityPeriod: ref?.current?.requestValidityPeriod,
									deviceDetailDTOList: Object.values(res)?.map((v: any) => ({
										...v,
										id: v?.id || v?.deviceDetailId
									}))
								})
								message.success('二类咨询单价格调整成功！')
								setDrawerConfig({ open: false })
							}}
							loading={loading}
						>
							提交
						</Button>
					)}
				</>
			</div>
		)
	}, [drawerConfig?.open, loading])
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

	return (
		<div>
			<Drawer {...drawerConfig} maskClosable={false} onClose={() => setDrawerConfig({ open: false })} footer={foot}>
				{drawerConfig?.open && (
					<Children
						formRef={ref}
						setDrawerConfig={setDrawerConfig}
						state={state}
						showTablePrice={showTablePrice}
					/>
				)}
			</Drawer>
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
		</div>
	)
}
