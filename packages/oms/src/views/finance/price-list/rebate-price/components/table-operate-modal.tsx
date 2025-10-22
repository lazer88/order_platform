import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import React, { useEffect, useState, useRef } from '@shared/deps/react'
import { Form, Button, Input, Table, Space, message, Select, Radio, InputNumber } from '@shared/deps/antd'
import { deletePrice, submitPrice, updatePrice, voidPrice } from '@/api/finance/price-list'
import { useSetState } from '@shared/deps/ahooks'
import { PRICE_TYPE_ENUM, PRICE_TYPE_NAME, returnFloat } from '../../config'
import lodash from '@shared/deps/lodash'
import { ModalTypeEnum } from '../../modal-type.enum'
import CommodityFailModal from '../../components/commodity-fail-modal'
import { IFailModalData } from '../../interface'
import Modules from './styles.module.scss'

interface Props {
	visible: boolean
	operateType: string
	onClose: Function
	updateData?: Function
	failData?: { name?: string, failMsg?: string, type: string; data?: JSX.Element, context: string }
	id: number | number[]
	updateModal?: Function
	num?: number
	onConfirm?: (obj?: any) => void
	onNext?: Function
	description?: string | JSX.Element
	priceType: PRICE_TYPE_ENUM // 基准价：1,政策价：2,指定价：3
}

const OperateModal = (props: Props) => {
	const {
		visible,
		operateType,
		onClose,
		failData,
		updateData,
		id,
		updateModal,
		num,
		onConfirm,
		priceType,
		description,
		onNext
	} = props
	const [failModalData, setFailModalData] = useSetState<IFailModalData>({
		visible: false,
		title: '',
		tipTitle: '',
		warnMsg: '',
		tipContext: '',
		failList: [],
		type: 'commodity'
	})
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: ''
	})
	const [form] = Form.useForm()
	useEffect(() => {
		if (visible) {
			openModal(operateType)
		}
	}, [visible])

	const openModal = (type: string) => {
		const cancelBth = {
			btnText: '取消',
			type: 'primary' as 'primary',
			ghost: true,
			onClick: () => onClose()
		}
		const confirmBth = {
			btnText: '确定',
			type: 'primary' as 'primary',
			onClick: () => onClose()
		}
		const modalOption: { [key: string]: Omit<ConfirmProps, 'visible'> } = {
			[ModalTypeEnum.DELETE]: {
				title: '删除确认',
				width: 360,
				description: (
					<>
						<div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>删除价格表</div>
						<div style={{ fontWeight: 'normal' }} >删除后，数据不可恢复</div>
					</>
				),
				warningMsg: '请确认，是否继续删除？',
				footer: [
					cancelBth,
					{
						btnText: '删除',
						danger: true,
						onClick: delOperate
					}
				]
			},
			[ModalTypeEnum.OPERATE_FAIL]: {
				title: '操作失败',
				width: 360,
				description: (
					<>
						<div>{`${failData?.type}价格表`}</div>
						<div>{failData?.context}</div>
					</>
				),
				warningMsg: '操作失败，请检查！',
				footer: [confirmBth]
			},
			[ModalTypeEnum.SUBMIT]: {
				title: '提交确认',
				width: 360,
				description: (
					<>
						<div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>提交价格表</div>
						<div style={{ fontWeight: 'normal' }}>提交后不可修改</div>
					</>
				),
				warningMsg: '请确认，是否继续提交？',
				footer: [
					cancelBth,
					{
						btnText: '提交',
						type: 'primary',
						onClick: () => {
							if (failData?.type === 'rebateSubmit') {
								onNext?.()
							} else {
								submitOperate()
							}
						}
					}
				]
			},
			[ModalTypeEnum.START]: {
				title: '启用确认',
				width: 400,
				description: (
					<>
						<div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>启用价格表</div>
						<div style={{ fontWeight: 'normal' }}>启用后，价格表将根据开始结束时间进行生效</div>
					</>
				),
				warningMsg: '请确认，是否继续启用？',
				footer: [
					cancelBth,
					{
						btnText: '启用',
						type: 'primary',
						onClick: () => updateOperate(ModalTypeEnum.START)
					}
				]
			},
			[ModalTypeEnum.DISABLE]: {
				title: '禁用确认',
				width: 360,
				description: (
					<>
						<div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>禁用价格表</div>
						<div style={{ fontWeight: 'normal' }}>禁用后，价格表将不生效，在失效前可重新启用</div>
					</>
				),
				warningMsg: '请确认，是否继续禁用？',
				footer: [
					cancelBth,
					{
						btnText: '禁用',
						danger: true,
						onClick: () => updateOperate(ModalTypeEnum.DISABLE)
					}
				]
			},
			[ModalTypeEnum.VOID]: {
				title: '作废确认',
				width: 360,
				description: (
					<>
						<div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>作废价格表</div>
						<div style={{ fontWeight: 'normal' }}>作废后，价格表将永久失效</div>
					</>
				),
				warningMsg: '请确认，是否继续作废？',
				footer: [
					cancelBth,
					{
						btnText: '作废',
						danger: true,
						onClick: voidOperate
					}
				]
			},
			[ModalTypeEnum.BATCH_DEL]: {
				title: '批量-删除确认',
				num: num,
				width: 360,
				description: (
					<>
						<div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>
							{description ?? '批量删除'}
						</div>
						<div style={{ fontWeight: 'normal' }}>删除后，数据不可恢复</div>
					</>
				),
				warningMsg: '请确认，是否继续删除？',
				footer: [
					cancelBth,
					{
						btnText: '批量删除',
						danger: true,
						onClick: () => onConfirm && onConfirm()
					}
				]
			},
			[ModalTypeEnum.COVER_PRODUCTS]: {
				title: '选择确认',
				width: 360,
				description: '当前选择商品与已选商品产品线不一致，',
				warningMsg: '将覆盖已选商品，请确认，是否继续？',
				footer: [
					cancelBth,
					{
						btnText: '覆盖',
						type: 'primary',
						onClick: () => onConfirm && onConfirm()
					}
				]
			},
			[ModalTypeEnum.BATCH_ADJUST_POINT]: {
				title: '批量调点位',
				num: num,
				width: 360,
				description: (
					<>
						<div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>填写点位</div>
						<div style={{ fontWeight: 'normal' }}>已勾选商品将填入以下点位</div>
					</>
				),
				warningMsg: '请确认，是否继续？',
				errList: (
					<>
						<Form form={form}>
							<Form.Item
								label="点位"
								name="point"
								rules={[
									{ required: true, message: '请输入点位' },
									{
										validator: async (rule, value) => {
											if (
												value &&
												!/^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/g.test(value)
											) {
												throw new Error('请输入两位小数')
											}
											if (value && (value >= 100 || value < 0)) {
												throw new Error('请输入0.00-99.99的数')
											}
										}
									}
								]}
							>
								<Input
									addonBefore={
										<Form.Item name="sign" initialValue={2} style={{ height: 30 }}>
											<Select
												style={{ width: 55 }}
												options={[
													{ label: '+', value: 1 },
													{ label: '-', value: 2 }
												]}
											></Select>
										</Form.Item>
									}
									addonAfter="%"
									onBlur={(e: any) => {
										if (e.target.value) {
											const val = returnFloat(lodash.round(e.target.value, 2))
											form.setFieldsValue({ point: val })
										}
									}}
								/>
							</Form.Item>
						</Form>
					</>
				),
				footer: [
					{
						btnText: '取消',
						type: 'primary',
						ghost: true,
						onClick: () => {
							form.resetFields()
							onClose()
						}
					},
					{
						btnText: '批量填入',
						type: 'primary',
						onClick: () => {
							form.validateFields().then(res => {
								onConfirm && onConfirm({ ...res })
								form.resetFields()
								onClose()
							})
						}
					}
				]
			},
			[ModalTypeEnum.BATCH_SET_PRICE]: {
				title: <span style={{ fontWeight: 600 }}>批量设置</span>,
				num: num,
				width: 400,
				description: (
					<Space direction="vertical" size={16}>
						<div>设置是否价格可见&可用于直接下单</div>
						<div style={{ fontSize: '12px', fontWeight: 'normal', color: '#64696e' }}>
							已勾选商品将更新以下【价格可见、可用于直接下单】设置结果
						</div>
					</Space>
				),
				warningMsg: '请确认，是否继续？',
				errList: (
					<Form form={form}>
						<Form.Item
							name="isPriceVisible"
							label="价格可见"
							labelCol={{ span: 10 }}
							rules={[{ required: true, message: '请选择是否价格可见' }]}
						>
							<Radio.Group>
								<Radio value={1}>是</Radio>
								<Radio value={0}>否</Radio>
							</Radio.Group>
						</Form.Item>
						<Form.Item shouldUpdate={(prev, current) => prev?.isPriceVisible !== current?.isPriceVisible}>
							{({ getFieldValue, setFieldValue }) => {
								const isPriceVisible = getFieldValue('isPriceVisible')
								if (isPriceVisible === 0) {
									setFieldValue('directOrder', 0)
								}
								return (
									<Form.Item
										name="directOrder"
										label="可用于直接下单"
										rules={[{ required: true, message: '请选择是否可用于直接下单' }]}
									>
										<Radio.Group disabled={isPriceVisible === 0}>
											<Radio value={1}>是</Radio>
											<Radio value={0}>否</Radio>
										</Radio.Group>
									</Form.Item>
								)
							}}
						</Form.Item>
					</Form>
				),
				footer: [
					{
						btnText: '取消',
						type: 'primary',
						ghost: true,
						onClick: () => {
							form.resetFields()
							onClose()
						}
					},
					{
						btnText: '批量设置',
						type: 'primary',
						onClick: () => {
							form.validateFields().then(res => {
								onConfirm && onConfirm({ ...res })
								form.resetFields()
								onClose()
							})
						}
					}
				]
			},
			[ModalTypeEnum.BATCH_SET_PRICE_COEFFICIENT]: {
				title: <span style={{ fontWeight: 600 }}>批量设置</span>,
				num: num,
				width: 400,
				description: (
					<Space direction="vertical" size={16}>
						<div>填写价格系数</div>
						<div style={{ fontSize: '12px', fontWeight: 'normal', color: '#64696e' }}>
							已勾选商品将填入/更新以下【价格系数】
						</div>
					</Space>
				),
				warningMsg: '请确认，是否继续？',
				errList: (
					<Form form={form}>
						<Form.Item
							name="coefficient"
							label="价格系数"
							rules={[{ required: true, message: '请填写价格系数' }]}
						>
							<InputNumber min={1.0} max={99.99} precision={2} style={{ width: '120px' }} />
						</Form.Item>
					</Form>
				),
				footer: [
					{
						btnText: '取消',
						type: 'primary',
						ghost: true,
						onClick: () => {
							form.resetFields()
							onClose()
						}
					},
					{
						btnText: '批量填入',
						type: 'primary',
						onClick: () => {
							form.validateFields().then(res => {
								onConfirm && onConfirm({ ...res })
								form.resetFields()
								onClose()
							})
						}
					}
				]
			},
			[ModalTypeEnum.OPERATE_FAIL_TABLE_NEXT]: {
				title: `${failData?.type}`,
				width: 900,
				description: (
					<>
						<div style={{ fontWeight: 'bold' }}>{`${failData?.name}`}</div>
						<div style={{ fontWeight: 'normal' }}>{failData?.failMsg}</div>
					</>
				),
				warningMsg: `${failData?.type}失败，请检查！`,
				footer: [
					cancelBth,
					{
						btnText: '继续提交',
						type: 'primary',
						onClick: () => {
							onNext?.(props)
						}
					}
				],
				errList: failData?.data ?? <></>
			},
			[ModalTypeEnum.OPERATE_FAIL_TABLE]: {
				title: `${failData?.type}失败`,
				width: 900,
				description: (
					<>
						<div style={{ fontWeight: 'bold' }}>{`${failData?.name}`}</div>
						<div style={{ fontWeight: 'normal' }}>{failData?.failMsg}</div>
					</>
				),
				warningMsg: `${failData?.type}失败，请检查！`,
				footer: [confirmBth],
				errList: failData?.data ?? <></>
			},
		}
		setModalData({ ...modalOption[type] })
	}

	//  提交
	const submitOperate = () => {
		return new Promise<void>((resolve, reject) => {
			let params = {
				priceId: id,
				type: priceType
			}
			submitPrice(params)
				.then((res: any) => {
					if (res.code == '00000') {
						if (res.data.result) {
							message.success(`${PRICE_TYPE_NAME[priceType]}提交成功`)
							updateData && updateData()
						} else {
							setFailModalData({
								visible: true,
								tipTitle: '提交价格表',
								tipContext: res.data.failMsg,
								warnMsg: '操作失败，请检查！',
								failList: res.data.commodityFailList
									? res.data.commodityFailList
									: res.data.applicationScopeFailList,
								type: res.data.commodityFailList ? 'commodity' : 'customer'
							})
						}
						resolve()
						onClose()
					}
				})
				.catch(err => {
					if (err.response?.data?.popupType == 2) {
						updateModal && updateModal({ type: '提交', context: err.response.data.msg })
					}
					reject(err)
					onClose()
				})
		})
	}

	//  删除
	const delOperate = () => {
		return new Promise<void>((resolve, reject) => {
			const params = {
				priceId: id,
				type: priceType
			}
			deletePrice(params)
				.then((res: any) => {
					if (res.code == '00000') {
						message.success(`${PRICE_TYPE_NAME[priceType]}删除成功`)
						updateData && updateData()
					}
					resolve()
					onClose()
				})
				.catch(err => {
					if (err.response?.data?.popupType == 2) {
						updateModal && updateModal({ type: '删除', context: err.response.data.msg })
					}
					reject(err)
					onClose()
				})
		})
	}

	//  作废
	const voidOperate = () => {
		return new Promise<void>((resolve, reject) => {
			const params = {
				priceId: id,
				type: priceType
			}
			voidPrice(params)
				.then((res: any) => {
					if (res.code == '00000') {
						message.success(`${PRICE_TYPE_NAME[priceType]}作废成功`)
						updateData && updateData()
					}
					resolve()
					onClose()
				})
				.catch(err => {
					if (err.response?.data?.popupType == 2) {
						updateModal && updateModal({ type: '作废', context: err.response.data.msg })
					}
					reject(err)
					onClose()
				})
		})
	}

	//  启用/禁用
	const updateOperate = (type?: ModalTypeEnum.START | ModalTypeEnum.DISABLE) => {
		return new Promise<void>((resolve, reject) => {
			const params = {
				priceId: id,
				type: priceType,
				statusSetting: type == 'START' ? 1 : 2
			}
			updatePrice(params)
				.then((res: any) => {
					if (res.code == '00000') {
						message.success(`${PRICE_TYPE_NAME[priceType]}${type == 'START' ? '启用' : '禁用'}成功`)
						updateData && updateData()
					}
					resolve()
					onClose()
				})
				.catch(err => {
					if (err.response?.data?.popupType == 2) {
						updateModal &&
							updateModal({ type: type == 'START' ? '启用' : '禁用', context: err.response.data.msg })
					}
					reject(err)
					onClose()
				})
		})
	}

	return (
		<div className={Modules['table-operate-modal']}>
			<ConfirmModal
				visible={visible}
				{...modalData}
				title={<span style={{ fontWeight: 'bold' }}>{modalData?.title}</span>}
				onCancel={() => onClose()}
			/>
			<CommodityFailModal
				{...failModalData}
				onCancel={() => setFailModalData({ visible: false })} />
		</div>
	)
}

export default OperateModal
