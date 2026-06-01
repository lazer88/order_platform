import React, { useState, useEffect, useRef } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Modal, Button, Table, Space, Descriptions, message, Form, Input, InputNumber, Alert } from '@shared/deps/antd'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Schema } from '@/components/form-render'
import HeaderForm from '@/components/header-form'
// import { monthlyCreate } from '@/api/commodity-management/monthly-plan-commodity'
import NumberControl from '../number-control'
import { monthPlanOrderSplit, listCommodities4MonthPlanDelivery } from '@/api/monthly'
import { useNavigate } from 'react-router-dom'
import { deepCopy } from '@/utils/common'
import lodash from '@shared/deps/lodash'
import dayjs from '@shared/deps/dayjs'

interface Props {
	title: string
	visible: boolean
	onClose: Function
	dict: Record<string, any>
	type: 'checkbox' | 'radio'
	onConfirm: Function
}

type state = {
	productLine?: string
	commodityModelAllLike?: string
	commodityCodeAllLike?: string
	planMonth?: number
	size: number
	page: number
}

export interface CommodityItem {
	commodityId: number
	series?: string
	productLine: number | string
	model?: string
	code?: string
	deliveryQty: number
	selectedQty?: number
}

const ChooseCommodity = (props: Props) => {
	const { title, visible, dict, onClose, type, onConfirm } = props
	const defaultProductLine =
		dict?.commodity_product_line_value.length > 0
			? dict?.commodity_product_line_value?.sort(
					(a: { value: number }, b: { value: number }) => a.value - b.value
			  )[0]?.value
			: null
	const formRef = useRef<any>(null)
	const { useForm } = Form
	const navigate = useNavigate()
	const [form] = useForm()
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [submitLoading, setSubmitLoading] = useState<boolean>(false)
	const [state, setState, resetState] = useResetState<state>({ productLine: defaultProductLine, size: 10, page: 1 })
	const [tableData, setTableData] = useSetState<{ data: CommodityItem[]; loading: boolean; total: number }>({
		data: [],
		loading: false,
		total: 0
	})

	useEffect(() => {
		if (visible) {
			resetState()
			setSelectedRowKey([])
		}
	}, [visible])

	useEffect(() => {
		getListData()
	}, [state])
	useEffect(() => {
		formRef.current?.current?.setFieldValue('productLine', defaultProductLine)
	}, [formRef.current])

	const getListData = () => {
		let datas = lodash.cloneDeep(state)
		if (datas.planMonth) {
			datas.planMonth = dayjs(datas.planMonth).startOf('month').valueOf()
		}
		setTableData({ loading: true })
		listCommodities4MonthPlanDelivery(datas)
			.then((res: any) => {
				setTableData({ data: res.data, loading: false })
				setSelectedRowKey([])
			})
			.catch(() => {
				setTableData({ loading: false })
			})
	}

	const onSelectedRowChange = (selectedRowKeys: React.Key[], selectedRows: CommodityItem[]) => {
		const newRows = selectedRows.filter((i: any) => !selectedRowKey.includes(i.commodityId))
		const data = deepCopy(tableData.data)
		data?.forEach((i: any) => {
			newRows?.forEach((it: any) => {
				if (i.commodityId == it.commodityId) {
					i.selectedQty = i.deliveryQty
					form.setFieldValue([i.commodityId, 'selectedQty'], i.deliveryQty)
				}
			})
		})
		setTableData({ data: data })
		setSelectedRowKey(selectedRowKeys) //更新数据
	}
	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: onSelectedRowChange
	}
	const chooseSchema = (dict: Record<string, any>) => {
		const inputList: Schema = {
			productLine: {
				type: 'number',
				title: '产品线',
				placeholder: '请选择产品线',
				// required: true,
				widget: 'select',
				props: {
					options: dict?.commodity_product_line_value
				}
			},
			commodityModelAllLike: {
				title: '商品型号',
				type: 'string',
				max: 100,
				placeholder: '请输入型号'
			},
			commodityCodeAllLike: {
				title: '商品编码',
				type: 'string',
				max: 100,
				placeholder: '请选择商品编码'
			},
			planMonth: {
				type: 'string',
				title: '计划月份',
				format: 'month'
			}
		}
		return inputList
	}
	const columns = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: CommodityItem, index: number) => {
				return (
					<>
						{/* <Form.Item noStyle name={[record.id, 'id']} initialValue={record?.id || ''}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={[record.id, 'categoryId']} initialValue={record?.categoryId || ''}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item> */}
						{index + 1}
					</>
				)
			}
		},
		{
			title: '系列',
			dataIndex: 'series'
		},
		{
			title: '产品线',
			dataIndex: 'productLine',
			width: 100,
			render: (text: string) => (
				<>
					{dict?.commodity_product_line_value.find((i: { label: string; value: string }) => i.value == text)
						?.label || ''}
				</>
			)
		},
		{
			title: '商品型号',
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			dataIndex: 'code'
		},
		{
			title: '计划月份',
			dataIndex: 'planMonth',
			width: 100,
			render: (value: string | null) => {
				return <span>{value ? dayjs(value).format('YYYY-MM') : '--'}</span>
			}
		},
		{
			title: '可申请发货数量',
			dataIndex: 'deliveryQty',
			width: 150,
			render: (text: number, record: CommodityItem) => <>{text || text == 0 ? text : 0}</>
		},
		{
			title: '选择数量',
			dataIndex: 'selectedQty',
			width: 150,
			render: (text: string, record: CommodityItem, index: number) => (
				<Form.Item
					name={[record.commodityId, 'selectedQty']}
					initialValue={text}
					rules={[
						{
							required: true,
							validator: async (rule, value) => {
								if (value > record.deliveryQty) {
									throw new Error('不能超过可下单数量')
								}
							}
						},
						{
							required: true,
							validator: async (rule, value) => {
								if (value && /[^0-9]/.test(value)) {
									throw new Error('请输入数字')
								} else if (value && +value == 0) {
									throw new Error('最低数量不能小于1')
								}
							}
						},
						...(selectedRowKey.includes(record.commodityId)
							? [{ required: true, message: '请填写选择数量' }]
							: [])
					]}
				>
					{selectedRowKey.includes(record.commodityId) ? (
						<div key={record.commodityId}>
							<Input
								defaultValue={record.deliveryQty}
								style={{ width: '80px' }}
								onChange={(e: any) => {
									if (e.target.value) {
										const data = deepCopy(tableData.data)
										data?.forEach((i: any) => {
											if (i.commodityId == record.commodityId) {
												i.selectedQty = e.target.value
											}
										})
										setTableData({ data: data })
									}
								}}
							></Input>
						</div>
					) : (
						'--'
					)}
				</Form.Item>
			)
		}
	]

	const onCancel = () => {
		onClose()
	}
	const onOk = () => {
		form.validateFields().then(values => {
			let checkArr = tableData.data?.filter((i: any) => selectedRowKey.includes(i.commodityId))
			checkArr.forEach((i: any) => {
				if (!i.selectedQty) {
					i.selectedQty = i.deliveryQty
				}
			})
			let commodityIdList = checkArr.map(i => ({
				commodityId: i.commodityId,
				productLine: i.productLine,
				selectedQty: i.selectedQty
			}))
			onConfirm(state?.planMonth ? dayjs(state?.planMonth).startOf('month').valueOf() : null, commodityIdList)
			// navigate(toPath('/send-out-goods/send-order/add'), {
			// 	state: {
			// 		source: 'monthlyPlan',
			// 		planMonth: state?.planMonth ? dayjs(state?.planMonth).startOf('month').valueOf() : null,
			// 		commodityIdList: JSON.stringify(commodityIdList)
			// 	}
			// })

			// monthPlanOrderSplit(checkArr)
			// 	.then((res: any) => {
			// 		const { code, data } = res
			// 		if (code === '00000') {
			// 			console.log(data,'data')
			// 			const { key, supplier, supplierName, consignee  } = data
			// 			setSubmitLoading(false)
			// 			navigate(toPath('/monthly/create-order'), {
			// 				state: {
			// 					placeOrderType: 1,// 1渠道下单 2代客下单
			// 					orderType: 3,
			// 					key,
			// 					supplier,
			// 					supplierName,
			// 					consignee
			// 				}
			// 			})
			// 		}
			// 	})
			// 	.finally(() => {
			// 		setSubmitLoading(false)
			// 	})
		})
	}

	const Footer = () => (
		<div
			style={{
				display: 'flex',
				justifyContent: type == 'checkbox' ? 'space-between' : 'end',
				alignItems: 'center'
			}}
		>
			{type == 'checkbox' && <span>已选择{selectedRowKey.length}项</span>}
			<Space>
				<Button type="primary" ghost onClick={() => onCancel()}>
					取消
				</Button>

				<Button type="primary" disabled={selectedRowKey.length == 0} loading={submitLoading} onClick={onOk}>
					确定
				</Button>
			</Space>
		</div>
	)

	const reset = () => {
		formRef.current?.current?.setFieldValue('productLine', defaultProductLine)
		setState(prev => ({
			productLine: defaultProductLine,
			page: 1,
			size: 10
		}))
	}
	return (
		<>
			<Modal title={title} open={visible} width={1200} onCancel={() => onCancel()} footer={<Footer />}>
				<Alert style={{ marginBottom: 10 }} message="不包含审批中的调整单商品" type="warning" showIcon />
				<HeaderForm
					ref={formRef}
					schema={chooseSchema(dict)}
					submit={(e: state) =>
						setState(prev => ({
							...prev,
							...e,
							page: 1,
							size: 10
						}))
					}
					reset={() => reset()}
				/>
				<Form name="goods" form={form}>
					<Table
						columns={columns}
						dataSource={tableData.data}
						loading={tableData.loading}
						rowKey={record => record.commodityId}
						rowSelection={{
							type: type,
							...rowSelection
						}}
						pagination={false}
					></Table>
				</Form>
			</Modal>
		</>
	)
}

export default ChooseCommodity
