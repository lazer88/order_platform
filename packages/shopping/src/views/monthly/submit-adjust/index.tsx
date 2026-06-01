import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useMemo, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Table, Space, Button, Form, Input, Popconfirm, Typography, message, Spin } from '@shared/deps/antd'
import modules from '../create-plan/index.module.scss'
import { deepCopy, getDictDetails } from '@/utils/common'
import { useResetState, useSetState } from '@shared/deps/ahooks'

import { adjustEdit, adjustSubmit, getMonthPlanAdjustSplitResult, viewForEdit } from '@/api/monthly'
import ScrollBar from 'react-custom-scrollbars'
import { FormDatas } from '@/views/order-center/order/detail/components/common'
import { baseColumns } from '../create-plan/const'
import { useSelector } from 'react-redux'
import { CounterState } from '@/store'
import TitleBar from '@/components/title-bar'
import SpinLoading from '@/components/spin-loading'
import NumberControl from '@/components/number-control'
import ComModal, { ConfirmProps } from '@/components/confirm-modal'
import { useBoolean } from '@/hooks'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import dayjs from '@shared/deps/dayjs'
import { getOppColumns } from '../adjust/detail/const'
import { ObjectMapStructure } from '@/utils/dict.handler'

type DataType = {
	commodityId: number
	model: string
	code: string
	plannedQty?: number
	deliveryPeriod: number
	reason?: string
}

const dict = await getDictDetails(
	'order_month_plan_adjust_relation_contract_info,order_month_plan_adjust_type,order_month_plan_adjust_range,commodity_product_line_value,order_product_line',
	false,
	ObjectMapStructure
)

export default function index() {
	const navigate: any = useNavigate()
	const [form] = Form.useForm()
	const { state } = useLocation()
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const [baseData, setBaseData] = useSetState<any>({
		create_user: user?.nickname,
		custom_name: user?.outletsName,
		supplierName: '',
		adjustType: '',
		adjustRange: '',
		planMonth: ''
	})
	const [loading, onLoading] = useBoolean()
	const [relationData, setRelationData] = useState<any>({})
	const [tableData, setTableData] = useState<DataType[]>([])
	const [id, setId] = useState<number | null>(null)
	const [showModal, onShowModal] = useBoolean()
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})
	useEffect(() => {
		if (state) {
			state?.key && init(state?.key)
			state?.id && getDetailById(state?.id)
			setId(state?.id)
		}
	}, [])

	const init = (key: string) => {
		onLoading.on()
		getMonthPlanAdjustSplitResult({ key })
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					onLoading.off()
					setBaseData((res: any) => ({ ...res, ...data }))
					setRelationData(data?.relationInfo)
					setTableData(data?.commodityList)
				}
			})
			.finally(() => {
				onLoading.off()
			})
	}
	const getDetailById = (id: number) => {
		onLoading.on()
		viewForEdit(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					onLoading.off()
					setBaseData((res: any) => ({ ...res, ...data }))
					setRelationData(data?.relationInfo)
					setTableData(data?.commodityList)
				}
			})
			.finally(() => {
				onLoading.off()
			})
	}

	const manageData = (data: any) => {
		const { submitResult, failType, failReason, failList, successInfo } = data
		if (submitResult) {
			navigate('/monthly/submit-adjust-submit', {
				state: {
					result: successInfo
				}
			})
		} else {
			const msgObj: { [key: number]: { description: string; warninText: string } } = {
				1: {
					description: '以下商品已下架',
					warninText: '提交失败，请检查！'
				},
				2: {
					description: '月计划规则已变，当前已不符合新规则',
					warninText: '提交失败，请重新确认!'
				},
				3: {
					description: failReason,
					warninText: '提交失败，请处理后再下计划!'
				},
				4: {
					description: '',
					warninText: '以下商品无法提交，请检查！'
				}
			}
			if (failType == 2 || failType == 3) {
				setModalData({
					title: '调整失败',
					onCancel: () => onShowModal.off(),
					description: '月计划调整',
					content: <>{msgObj[failType].description}</>,
					warningMsg: msgObj[failType].warninText,
					footer: [
						{
							key: 'submit',
							type: 'primary',
							onClick: () => {
								onShowModal.off()
								navigate('/monthly', { state: { activeKey: 'adjust' } })
							},
							btnText: '确定'
						}
					]
				})
			} else {
				setModalData({
					title: '调整失败',
					type: 'table',
					width: 800,
					description: '月计划调整',
					content: <>{msgObj[failType].description}</>,
					warningMsg: msgObj[failType].warninText,
					onCancel: () => onShowModal.off(),
					tableContent: (
						<Table
							columns={getFileColumns(failType)}
							dataSource={failList}
							rowKey={record => record.commodityId}
							pagination={false}
						></Table>
					),
					footer: [
						{
							key: 'submit',
							type: 'primary',
							onClick: () => {
								const data = deepCopy(tableData)
								data.forEach((list: any) => {
									const matchingItem = failList.find(
										(item: any) => item.commodityId === list.commodityId
									)
									if (matchingItem) {
										list.reason = failType == 1 ? '已下架' : matchingItem.reason
									}
								})
								setTableData(data)
								onShowModal.off()
							},
							btnText: '确定'
						}
					]
				})
			}
			onShowModal.on()
		}
	}
	const submit = () => {
		baseData.commodityList = tableData
		let obj = baseData
		obj.customerName = obj.custom_name ?? ''
		if (id) {
			adjustEdit({ id, ...obj })
				.then((res: any) => {
					const { code, data } = res
					if (code === '00000') {
						manageData(data)
					}
				})
				.catch((err: any) => {})
		} else {
			adjustSubmit(obj)
				.then((res: any) => {
					const { code, data } = res
					if (code === '00000') {
						manageData(data)
					}
				})
				.catch((err: any) => {})
		}
	}

	const updateTable = (num: number, commodityId: number) => {
		const data = deepCopy(tableData)
		data?.forEach((i: any) => {
			if (i.commodityId == commodityId) {
				i.adjustQty = num
				i.adjustAfterPlannedQty =
					num > 0 ? i.adjustBeforePlannedQty + +num : i.adjustBeforePlannedQty - Math.abs(num)
			}
		})
		setTableData(data)
	}
	// 删除商品
	const handleDel = (record: any, delKey: number) => {
		console.log('删除', record, delKey)
		let data = deepCopy(tableData)
		if (tableData.length === 1) {
			return message.error('最少保留一个商品！')
		}
		data.splice(delKey, 1)
		setTableData(data)
	}
	const getFileColumns = (type: number) => {
		const fileColumns = [
			{
				title: '序号',
				dataIndex: 'id',
				width: 80,
				render: (text: string, record: any, index: number) => <>{index + 1}</>
			},
			{
				title: '产品线',
				dataIndex: 'productLine',
				render: (text: string, record: any) => <>{dict?.commodity_product_line_value[text]} </>
			},
			{
				title: '型号',
				dataIndex: 'model'
			},
			{
				title: '商品编码',
				dataIndex: 'code'
			},
			...(type == 4
				? [
						{
							title: '原因',
							dataIndex: 'reason'
						}
				  ]
				: [])
		]
		return fileColumns
	}
	const getTabColumns = (adjustRange: number) => {
		const tabColumns = [
			{
				title: '序号',
				dataIndex: 'id',
				width: 80,
				render: (text: string, record: DataType, index: number) => <>{index + 1}</>
			},
			{
				title: '操作',
				dataIndex: 'operation',
				render: (text: string, record: DataType, index: number) => (
					<Space size={16}>
						<Popconfirm title="请确认是否删除?" onConfirm={() => handleDel(record, index)}>
							<Typography.Link type="danger">删除</Typography.Link>
						</Popconfirm>
					</Space>
				)
			},
			{
				title: '商品型号',
				dataIndex: 'model',
				render: (text: number, record: DataType) => (
					<>
						<div>{text}</div>
						{record?.reason && (
							<div style={{ color: 'red' }}>
								<ExclamationCircleOutlined />
								{record?.reason}
							</div>
						)}
					</>
				)
			},
			{
				title: '商品编码',
				dataIndex: 'code'
			},
			...(adjustRange == 1 && baseData?.adjustRange == 1
				? [
						{
							title: '调整前计划数量',
							dataIndex: 'adjustBeforePlannedQty',
							render: (text: number, record: DataType) => <>{text ? text : 0}</>
						},
						{
							title: '可调整数量',
							dataIndex: 'adjustableQty',
							render: (text: number, record: DataType) => <>{text ? text : 0}</>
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
													if (record.commodityId > 99999) {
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
										}
									]}
								>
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
								</Form.Item>
							)
						},
						{
							title: '调整后计划数量',
							dataIndex: 'adjustAfterPlannedQty',
							render: (text: number, record: DataType) => <>{text ? text : 0}</>
						}
				  ]
				: [
						{
							title: '计划数量',
							dataIndex: 'adjustQty',
							render: (text: string, record: any, index: number) => (
								<Form.Item name={[record.commodityId, 'adjustQty']}>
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
								</Form.Item>
							)
						},
						{
							title: '供货期(天)',
							dataIndex: 'deliveryPeriod',
							render: (text: number, record: DataType) => <>{text ? text : 0}</>
						}
				  ])
		]
		return tabColumns
	}
	const amountNumber = useMemo(() => {
		let data: any[] = deepCopy(tableData)
		let amount = 0
		amount = data?.reduce((amount: number, i: any) => amount + Math.abs(+i.adjustQty), 0)
		return amount
	}, [tableData])

	return (
		<>
			<div className={modules['create-plan']}>
				<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 208px)' }}>
					<div className={modules.orderType}>
						<span>
							计划调整-
							{dict?.order_month_plan_adjust_type
								? dict?.order_month_plan_adjust_type[baseData?.adjustType + '']
								: ''}
						</span>
					</div>
					{baseData?.adjustType == 2 && <TitleBar label="基本信息"></TitleBar>}
					<FormDatas columns={baseColumns} datas={baseData} />
					{baseData?.adjustType == 2 && (
						<>
							<TitleBar label="关联信息" />
							<FormDatas
								columns={getOppColumns(dict, relationData, state?.id, 'noDown')}
								datas={relationData}
							/>
						</>
					)}

					{loading ? (
						<SpinLoading />
					) : (
						<div className={modules.productList}>
							{baseData?.adjustType == 1 && (
								<div
									className={modules.header}
									style={{ display: 'flex', justifyContent: 'space-between' }}
								>
									<span>
										{dict?.order_month_plan_adjust_range
											? dict?.order_month_plan_adjust_range[baseData?.adjustRange + '']
											: ''}
									</span>
									<span>
										产品线:{' '}
										{dict?.order_product_line
											? dict?.order_product_line[baseData?.productLine]
											: ''}
									</span>
								</div>
							)}
							<div style={{ padding: '16px 16px 0' }}>
								<Form form={form} component={false}>
									<TitleBar label="商品明细"></TitleBar>
									<Table
										columns={getTabColumns(+baseData?.adjustRange)}
										rowKey={record => record.commodityId}
										dataSource={tableData}
										pagination={false}
									/>
									<div className={modules.summarize}>
										<div className={modules.leftTex}>
											<div className={modules.item}>
												<span>计划月份：</span>
												<span className={modules.val}>
													{baseData.planMonth
														? dayjs(baseData.planMonth).format('YYYY-MM')
														: ''}
												</span>
											</div>
										</div>
									</div>
								</Form>
							</div>
						</div>
					)}
				</ScrollBar>
			</div>
			<div className={modules['submit-box']}>
				<div className={modules['money-box']}>
					变动量 <span> {amountNumber} </span>件
				</div>
				<Space>
					<Button style={{ width: '120px' }} onClick={() => navigate('/monthly/create-adjust')}>
						重新调整
					</Button>
					<Button type="primary" style={{ width: '120px' }} onClick={submit}>
						提交
					</Button>
				</Space>
			</div>
			{showModal && <ComModal visible={showModal} {...modalData} />}
		</>
	)
}
