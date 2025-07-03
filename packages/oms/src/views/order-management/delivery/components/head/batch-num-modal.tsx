import { Alert, Button, Form, Input, message, Modal, Popover, Space, Table } from '@shared/deps/antd'
import { FC, useEffect, useRef, useState } from '@shared/deps/react'
import BatchEditNumModal from '../../approve/components/batch-edit-num-modal'
import { useSetState } from '@shared/deps/ahooks'
import {
	getSourceToBeSoughtPlanItemList,
	updateOrderDeliveryPlanBatchNumPushToOms
} from '@/api/order-mangement/delivery'
import { ColumnsType } from '@shared/deps/antd'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'

interface IProps {
	open: boolean
	onClose: () => void
	deliveryId: number | string
}

interface ITableItem {
	id: number
	code: string
	commodityModel: string
	commodityCode: string
	batchNum: string
}

const BatchNumModal: FC<IProps> = ({ open, onClose, deliveryId }) => {
	const [batchNumEditModal, setBatchEditNumModal] = useState(false)
	const [loading, setLoading] = useState(false)
	const [form] = Form.useForm()
	const formArr = Form.useWatch('formArr', form)
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [initData, setInitData] = useState<ITableItem[]>([])
	const [failData, setFailData] = useSetState({ data: [], open: false })
	const [failModal, setFailModal] = useSetState<ConfirmProps>({ title: '', visible: false })

	const onDetermineBatchEditNum = (data: { deliveryBatchNum: string }) => {
		const newData = form.getFieldsValue()?.formArr.map((i: { id: number; batchNum: string }) => {
			return { ...i, batchNum: selectedRowKey.includes(i.id) ? data.deliveryBatchNum : i.batchNum }
		})
		form.setFieldsValue({ formArr: newData })
	}

	const columns: ColumnsType<ITableItem> = [
		{ title: '序号', width: 80, render: (text: string, record: ITableItem, index: number) => <>{index + 1}</> },
		{ title: '发货计划明细行号', dataIndex: 'code', width: 180 },
		{
			title: '商品型号',
			dataIndex: 'commodityModel',
			width: 250,
			ellipsis: {
				showTitle: false
			},
			render: (text: string, record: ITableItem, index: number) => <Popover content={text}>{text}</Popover>
		},
		{ title: '商品编码', dataIndex: 'commodityCode', width: 180 },
		{
			title: '批次号',
			dataIndex: 'batchNum',
			render: (text: string, record: ITableItem, index: number) => (
				<Form.Item
					name={[index, 'batchNum']}
					rules={[
						{
							validator: async (_: any, value: string) => {
								const initVal = initData.find((i: { id: number }) => i.id === record.id)?.batchNum
								if (initVal === value && selectedRowKey.includes(record.id)) {
									throw new Error('批次号未发生变化，请取消勾选')
								}
							}
						}
					]}
				>
					<Input maxLength={8} placeholder="请输入"></Input>
				</Form.Item>
			)
		}
	]

	const closeModal = () => {
		setSelectedRowKey([])
		form.resetFields()
		onClose()
	}

	useEffect(() => {
		if (open) getDataList()
	}, [open])

	const getDataList = () => {
		setLoading(true)
		getSourceToBeSoughtPlanItemList(deliveryId)
			.then(({ data }) => {
				form.setFieldsValue({
					formArr: data
				})
				setInitData(data)
			})
			.finally(() => {
				setLoading(false)
			})
	}

	const onOk = () => {
		if (selectedRowKey.length === 0) return message.warning('请选择发货计划明细')
		form.validateFields().then(res => {
			const orderDeliveryPlanItemPushToOmsDTOS = form
				.getFieldsValue()
				?.formArr?.filter((j: { id: number }) => selectedRowKey.includes(j.id))
				.map((i: { id: number; batchNum: number }) => {
					return { orderDeliveryPlanItemId: i.id, batchNum: i.batchNum }
				})
			if (orderDeliveryPlanItemPushToOmsDTOS.some((i: { batchNum: string }) => !i.batchNum))
				return message.warning('勾选的批次号不能为空')
			console.log(orderDeliveryPlanItemPushToOmsDTOS)
			updateOrderDeliveryPlanBatchNumPushToOms({
				orderDeliveryPlanItemPushToOmsDTOS: orderDeliveryPlanItemPushToOmsDTOS
			})
				.then(({ data }) => {
					if (data?.result) {
						message.success('修改成功')
						closeModal()
					} else {
						setFailData({
							open: true,
							data: data?.pushOmsFailDTOList
						})
					}
				})
				.catch(err => {
					setFailModal({
						visible: true,
						title: '操作失败',
						width: 350,
						description: (
							<>
								<div>修改批次号</div>
								<div>{err?.response?.data?.msg}</div>
							</>
						),
						warningMsg: '提交失败',
						footer: [
							<Button type="primary" onClick={() => setFailModal({ visible: false })}>
								确定
							</Button>
						]
					})
				})
		})
	}

	return (
		<>
			<Modal
				open={open}
				title="修改发货批次"
				width={900}
				onCancel={closeModal}
				footer={
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
						<span>
							已选择<span style={{ color: '#7160b3' }}>{selectedRowKey.length}</span>项
						</span>
						<Space>
							<Button type="primary" ghost onClick={closeModal}>
								取消
							</Button>
							<Button type="primary" onClick={onOk}>
								确定
							</Button>
						</Space>
					</div>
				}
			>
				<Alert
					type="warning"
					message="仅支持针对待寻源的发货计划明细行修改批次"
                    showIcon
					style={{ marginBottom: 16 }}
				></Alert>
				{selectedRowKey.length > 0 && (
					<Button type="primary" style={{ marginBottom: 16 }} onClick={() => setBatchEditNumModal(true)}>
						批量修改批次
					</Button>
				)}
				<Form form={form}>
					<Form.List name="formArr">
						{() => {
							return (
								<Table
									columns={columns}
									dataSource={formArr}
									loading={loading}
									pagination={false}
									rowKey="id"
									rowSelection={{
										type: 'checkbox',
										selectedRowKeys: selectedRowKey,
										onChange: (selectedRowKeys: React.Key[], selectedRows: ITableItem[]) => {
											setSelectedRowKey(selectedRowKeys)
										}
									}}
								/>
							)
						}}
					</Form.List>
				</Form>
			</Modal>
			<BatchEditNumModal
				open={batchNumEditModal}
				onClose={() => setBatchEditNumModal(false)}
				onDetermine={onDetermineBatchEditNum}
			/>
			<Modal
				open={failData.open}
				title="错误信息"
				onCancel={() => setFailData({ open: false })}
				onOk={() => setFailData({ open: false })}
			>
				<Alert type="error" message="以下发货计划明细修改批次号失败" showIcon style={{ marginBottom: 16 }} />
				<Table
					dataSource={failData.data}
					columns={[
						{ title: '发货计划行号', dataIndex: 'orderDeliveryPlanItemCode' },
						{ title: '型号', dataIndex: 'commodityModel' },
						{ title: '失败原因', dataIndex: 'failReason' }
					]}
					pagination={false}
				></Table>
			</Modal>
			<ConfirmModal {...failModal} onCancel={() => setFailModal({ visible: false })} />
		</>
	)
}

export default BatchNumModal
