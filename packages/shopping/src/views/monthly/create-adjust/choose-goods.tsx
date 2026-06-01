import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { Row, Col, Space, Steps, Button, Table, Form, Input } from '@shared/deps/antd'
import { BASE_PATH, toPath, stripPath } from '@/const'

import { useEffect, useRef, useState } from '@shared/deps/react'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
import { deepCopy, toPrice } from '@/utils/common'
import HeadForm from '@/components/header-form'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import NumberControl from '@/components/number-control'
import { adjustCommodityPage, newCommodityPage } from '@/api/monthly'
import dayjs from '@shared/deps/dayjs'
import lodash, { isNull } from '@shared/deps/lodash'

interface props {
	formRef: any
	wholeData: any
	dictObj: any
	states: { [key: string]: string | number | null }
	rangeType: string | number | null
	prev: Function
	submit: Function
}
export default function Index(props: props) {
	const { formRef, wholeData, dictObj, states, rangeType, prev, submit } = props
	const navigate: any = useNavigate()
	const { useForm } = Form
	const [form] = useForm()
	const [params, setParams, resetParams] = useResetState<any>({
		page: 1,
		size: 10
	})
	const [tableData, setTableData] = useSetState<any>({
		data: [],
		total: 0
	})
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

	useEffect(() => {
		setSelectedRowKeys([])
		getListData()
	}, [])
	useEffect(() => {
		getListData()
	}, [params])

	const getListData = () => {
		setTableData({ loading: true })
		console.log(wholeData.current, 'wholeData.current')
		const defaultParams = lodash.cloneDeep(wholeData.current)
		if (defaultParams.planMonth) {
			defaultParams.planMonth = dayjs(defaultParams.planMonth).startOf('month').valueOf()
		}

		if (rangeType == '2') {
			if (defaultParams.productLine) {
				defaultParams.productLineValue = defaultParams.productLine
			}
			delete defaultParams.adjustType
			delete defaultParams.adjustRange
			delete defaultParams.planArr
			delete defaultParams.productLine
			delete defaultParams.planMonth
		}

		const newParams = lodash.cloneDeep(params)
		if (newParams.commodityModelAllLike) {
			newParams.commodityModelFuzzy = newParams.commodityModelAllLike
		}
		if (newParams.commodityCodeAllLike) {
			newParams.commodityCodeFuzzy = newParams.commodityCodeAllLike
		}

		const getList =
			rangeType == '1'
				? adjustCommodityPage({ ...defaultParams, ...params })
				: newCommodityPage({ ...defaultParams, ...newParams, type: -2 })
		getList
			.then((res: any) => {
				let arr: any = wholeData.current?.planArr || []
				if (arr?.length > 0) {
					var ids = arr.map((i: { commodityId: number }) => i.commodityId)
					setSelectedRowKeys(ids)

					const data = deepCopy(res.data?.records)
					data?.forEach((item: any) => {
						const foundItem = arr?.find((i: any) => i.commodityId === item.commodityId)
						if (foundItem) {
							item.adjustQty = foundItem.adjustQty
						}
					})
					setTableData({
						data: data,
						total: res.data?.total,
						loading: false
					})
				} else {
					setTableData({
						data: res.data?.records,
						total: res.data?.total,
						loading: false
					})
				}
			})
			.catch(() => {
				setTableData({ loading: false })
			})
	}
	const rowSelection = {
		selectedRowKeys,
		onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
			setSelectedRowKeys(selectedRowKeys)
		}
	}
	const getCheckData = () => {
		let checkArr = []
		checkArr = tableData.data?.filter((i: any) => selectedRowKeys.includes(i.commodityId))
		return checkArr
	}
	const FormFooter: JSX.Element = (
		<Row justify="center">
			<Space>
				<Button
					type="primary"
					ghost
					onClick={() => {
						navigate('/monthly', { state: { tab: 3 } })
					}}
				>
					取消
				</Button>
				<Button
					type="primary"
					ghost
					onClick={() => {
						let obj = { planArr: getCheckData() }
						prev(obj)
					}}
				>
					上一步
				</Button>
				<Button
					type="primary"
					onClick={async () => {
						form.validateFields().then(values => {
							let checkArr = getCheckData()
							submit(checkArr)
						})
					}}
				>
					下一步
				</Button>
			</Space>
		</Row>
	)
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
		{
			title: '序号',
			dataIndex: 'commodityId',
			width: 80,
			render: (text: string, record: any, index: number) => {
				return <>{index + 1}</>
			}
		},
		{
			title: '系列',
			dataIndex: rangeType == '1' ? 'series' : 'categoryName',
			render: (v: string) => v || '--'
		},
		{
			title: '产品线',
			dataIndex: rangeType == '1' ? 'productLine' : 'productLineValue',
			render: (text: number) => <>{dictObj[text || '']}</>
		},
		{
			title: '商品型号',
			dataIndex: rangeType == '1' ? 'model' : 'commodityModel'
		},
		{
			title: '商品编码',
			dataIndex: rangeType == '1' ? 'code' : 'commodityCode',
			render: (v: string) => v || '--'
		},
		...(rangeType == '1'
			? [
					{
						title: '可调整数量',
						dataIndex: 'adjustableQty'
					},
					{
						title: (
							<>
								调整数量
								{/* <span style={{ color: '#FF5F67' }}> * </span> */}
							</>
						),
						dataIndex: 'adjustQty',
						render: (text: string, record: any, index: number) => (
							<Form.Item
								name={[record.commodityId, 'adjustQty']}
								initialValue={text}
								rules={[
									{
										required: true,
										validator: async (rule, value) => {
											if (value < 0 && Math.abs(value) > record.adjustableQty) {
												throw new Error('不能超过可调整数量')
											}
											if (value > 0) {
												if (record.adjustableQty > 99999) {
													throw new Error('不可再上调数量')
												} else if (value > 99999) {
													throw new Error('调整数量最大为99999')
												}
											}
										}
									},
									{
										required: true,
										validator: async (rule, value) => {
											if (value && /[^0-9-]/.test(value)) {
												throw new Error('请输入数字或负数')
											}
											if (value && value == '-') {
												throw new Error('请填写调整数量')
											}
										}
									},
									...(selectedRowKeys.includes(record.commodityId)
										? [{ required: true, message: '请填写调整数量' }]
										: [])
								]}
							>
								{selectedRowKeys.includes(record.commodityId) ? (
									<div key={record.commodityId}>
										<Input
											defaultValue={record.adjustQty}
											style={{ width: '80px' }}
											onChange={(e: any) => {
												if (e.target.value) {
													updateTable(e.target.value, record.commodityId)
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
			: [
					{
						title: '单位',
						dataIndex: 'unit'
					},
					{
						title: '供货期',
						dataIndex: 'deliveryPeriod'
					},
					{
						title: '价格(元)',
						dataIndex: 'price',
						render: (text: number, record: any) => {
							if (isNull(text)) {
								return '--'
							} else {
								return (
									<div>
										{text && text !== 0 && record?.isPriceVisible ? (
											<span style={{ color: '#F1761C' }}>￥{toPrice(Number(text))}</span>
										) : (
											'￥--.--'
										)}
									</div>
								)
							}
						}
					},
					{
						title: '价格类型',
						dataIndex: 'price',
						render: (text: number, record: any) => {
							if (isNull(text)) {
								return '暂无价格'
							}
							return '基准价'
						}
					},
					{
						title: '选择数量',
						dataIndex: 'adjustQty',
						render: (text: string, record: any, index: number) => (
							<Form.Item
								name={[record.commodityId, 'adjustQty']}
								rules={[
									...(selectedRowKeys.includes(record.commodityId)
										? [{ required: true, message: '请填写选择数量' }]
										: [])
								]}
							>
								{selectedRowKeys.includes(record.commodityId) ? (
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
			  ])
	]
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
		<div>
			{states.adjustRange == '1' ? <TitleBar label="调整计划内商品" /> : <TitleBar label="增加新商品" />}
			<HeadForm
				schema={formInputList}
				submit={(e: any) => {
					setParams((res: any) => ({ ...res, ...e, page: 1, size: 10 }))
				}}
				reset={() => resetParams()}
			></HeadForm>
			<Form form={form}>
				<Table
					rowSelection={{
						type: 'checkbox',
						...rowSelection
					}}
					columns={columns}
					rowKey={record => record.commodityId}
					dataSource={tableData.data}
					loading={tableData.loading}
					pagination={{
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
				/>
			</Form>
			<div style={{ marginTop: '10px' }}>{FormFooter}</div>
		</div>
	)
}
