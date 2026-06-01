import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useState, useEffect } from '@shared/deps/react'
import { Modal, Button, Table, Space, Form } from '@shared/deps/antd'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Schema } from '@/components/form-render'
import HeadForm from '@/components/header-form'
import NumberControl from '@/components/number-control'
import { newCommodityPage } from '@/api/monthly'

import { deepCopy } from '@/utils/common'
import lodash from '@shared/deps/lodash'
import dayjs from '@shared/deps/dayjs'

interface Props {
	title: string
	visible: boolean
	columns: any
	onClose: Function
	onSubmit: Function
	type: 'checkbox' | 'radio'
	wholeData: any
}

type state = {
	productLine?: string
	commodityModelAllLike?: string
	commodityCodeAllLike?: string
	size: number
	page: number
}

export interface CommodityItem {
	commodityId: number
	series?: string
	productLine: number | string
	model?: string
	code?: string
	orderQty: number
	selectedQty?: number
}

const ChooseCommodity = (props: Props) => {
	const { title, visible, wholeData, onClose, onSubmit, type } = props
	const { useForm } = Form
	const navigate = useNavigate()
	const { state } = useLocation()
	const [form] = useForm()
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [submitLoading, setSubmitLoading] = useState<boolean>(false)
	const [params, setParams, resetParams] = useResetState<state>({
		page: 1,
		size: 10
	})
	const [tableData, setTableData] = useSetState<{ data: CommodityItem[]; loading: boolean; total: number }>({
		data: [],
		loading: false,
		total: 0
	})
	useEffect(() => {
		if (visible) {
			resetParams()
			setSelectedRowKey([])
		    getListData()
		}
	}, [visible])

	useEffect(() => {
		getListData()
	}, [params])

	const getListData = () => {
		setTableData({ loading: true })
		const defaultParams = lodash.cloneDeep(wholeData.current)
		console.log(defaultParams)
		if (defaultParams.planMonth) {
			defaultParams.planMonth = dayjs(defaultParams.planMonth).startOf('month').format('YYYY-MM-DD HH:mm:ss')
		}
		if (defaultParams.productLine) {
			defaultParams.productLineValue = defaultParams.productLine
		}

		delete defaultParams.adjustType
		delete defaultParams.adjustRange
		delete defaultParams.planArr
		delete defaultParams.productLine
		// delete defaultParams.planMonth
		newCommodityPage({ ...defaultParams, ...params, type: -2, businessld: state?.id })
			.then((res: any) => {
				setTableData({ data: res.data.records, total: res.data.total, loading: false })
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
					i.selectedQty = i.orderQty
					form.setFieldValue([i.commodityId, 'selectedQty'], i.orderQty)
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
	const updateTable = (num: number, commodityId: number) => {
		const data = deepCopy(tableData.data)
		data?.forEach((i: any) => {
			if (i.commodityId == commodityId) {
				i.adjustQty = num
			}
		})
		setTableData({ data: data })
	}
	const formInputList: Schema = {
		commodityModelAllLike: {
			title: '型号',
			placeholder: '请输入型号',
			widget: 'input',
			max: 100,
			props: {
				allowClear: true
			}
		},
		commodityCodeAllLike: {
			title: '商品编码',
			placeholder: '请输入商品编码',
			widget: 'input',
			max: 100,
			props: {
				allowClear: true
			}
		}
	}
	const columns = [
		...props.columns,
		...[
			{
				title: '选择数量',
				dataIndex: 'adjustQty',
				render: (text: string, record: any, index: number) => (
					<Form.Item
						name={[record.commodityId, 'adjustQty']}
						rules={[
							...(selectedRowKey.includes(record.commodityId)
								? [{ required: true, message: '请填写选择数量' }]
								: [])
						]}
					>
						{selectedRowKey.includes(record.commodityId) ? (
							<div key={record.commodityId}>
								<>
									<NumberControl
										type="list"
										value={record.adjustQty}
										onChange={(num: number) => {
											updateTable(num, record.commodityId)
										}}
									/>
								</>
							</div>
						) : (
							'--'
						)}
					</Form.Item>
				)
			}
		]
	]
	const onOk = () => {
		form.validateFields().then(values => {
			let checkArr = tableData.data?.filter((i: any) => selectedRowKey.includes(i.commodityId))
			checkArr.forEach((i: any) => {
				if (!i.selectedQty) {
					i.selectedQty = i.orderQty
				}
			})
			onClose()
			onSubmit(checkArr)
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
				<Button type="primary" ghost onClick={() => onClose()}>
					取消
				</Button>

				<Button type="primary" disabled={selectedRowKey.length == 0} loading={submitLoading} onClick={onOk}>
					确定
				</Button>
			</Space>
		</div>
	)
	const pageChangeHandler = (page: number, pageSize: number) => {
		setParams((res: any) => ({
			...res,
			page
		}))
	}
	const sizeChangeHandle = (current: number, size: number) => {
		setParams((res: any) => ({
			...res,
			page: current,
			size
		}))
	}
	return (
		<>
			<Modal title={title} open={visible} width={1500} onCancel={() => onClose()} footer={<Footer />}>
				<HeadForm
					schema={formInputList}
					submit={(e: any) => {
						setParams((res: any) => ({ ...res, ...e, page: 1, size: 10 }))
					}}
					reset={() => resetParams()}
				></HeadForm>
				<Form name="goods" form={form}>
					<Table
						// scroll={{x:1500}}
						columns={columns}
						dataSource={tableData.data}
						loading={tableData.loading}
						rowKey={record => record.commodityId}
						rowSelection={{
							type: type,
							...rowSelection
						}}
						pagination={{
							disabled: tableData.loading,
							showQuickJumper: true,
							showSizeChanger: true,
							pageSize: params.size,
							current: params.page,
							total: tableData.total,
							showTotal: () => `共 ${tableData.total} 条记录`,
							pageSizeOptions: [10, 20, 30, 50, 100],
							onShowSizeChange: sizeChangeHandle,
							onChange: pageChangeHandler
						}}
					></Table>
				</Form>
			</Modal>
		</>
	)
}

export default ChooseCommodity
