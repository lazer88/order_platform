import { useEffect, useRef, useState } from '@shared/deps/react'
import { Table, Tooltip, Row, Col, Collapse, Descriptions, Button, Space, message } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import modules from '../../plan/detail/index.module.scss'
import { DownloadOutlined } from '@ant-design/icons'
import {
	downloadFileFromStream,
	getDictInfo,
	showFileStringByLength,
	showStringByLength,
	downLoadFileFromID
} from '@/utils'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { completeTask, getTodoTask } from '@/api/order-mangement/delivery'
import { useLocation, useNavigate } from 'react-router-dom'
import dayjs from '@shared/deps/dayjs'
import { adjustDetail, downLoadFile, viewCommodityPage } from '@/api/order-management/monthly'
import { getAdjustStatusColor } from '@/views/order-management/monthly/const'
import TitleBar from '@/components/title-bar'
import ScrollBar from 'react-custom-scrollbars'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import AuthWrapper from '@/components/auth-wrapper'
import { ObjectMapStructure } from '@/utils/dict.handler'

type Data = {
	loading: boolean
	data: DataType[]
	total: number
}
type DataType = {
	commodityId: number
	code?: string
	deliveryPeriod?: string
	plannedQty?: number
	orderedQty?: number
	unorderedQty?: number
}

const dict = await getDictInfo(
	'order_month_plan_adjust_status,order_month_plan_adjust_type,order_month_plan_adjust_relation_contract_info,order_product_line,order_file_classification',
	false,
	ObjectMapStructure
)

export default function index({ type }: { type?: string }) {
	const formRef = useRef<FormInstance>(null)
	const navigate = useNavigate()
	const [submitLoading, setSubmitLoading] = useState(false)
	const { state } = useLocation()
	const [headData, setHeadData] = useSetState<any>({})
	const [submitBtn, setSubmitBtn] = useState(false)

	const [todoTask, setTodoTask] = useState<{ [key: string]: string }>({
		taskName: ''
	})
	useEffect(() => {
		if (state) {
			getHeadData(state?.businessKey)
		}
	}, [])

	const getHeadData = (id: number) => {
		adjustDetail(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setHeadData(data)
				}
			})
			.finally(() => {})
	}

	const baseConf = (ifPlan: boolean) => [
		{
			value: 'planMonthStr',
			title: '计划月份',
			render: (value: string) => {
				return <span style={{ fontWeight: 'bold' }}>{value ? dayjs(value).format('YYYY-MM') : ''}</span>
			}
		},

		{
			value: 'adjustType',
			title: '调整类型',
			render: (value: string) => {
				return (
					<span style={{ color: '#333333' }}>{dict?.order_month_plan_adjust_type[headData?.adjustType]}</span>
				)
			}
		},
		...(ifPlan
			? [
					{
						value: 'adjustChangeQty',
						title: '变动量',
						render: (value: string) => {
							return <span>{value}</span>
						}
					}
			  ]
			: []),
		{
			value: 'customerName',
			title: '客户名称',
			render: (value: string) => {
				return <span style={{ color: '#333333' }}>{showStringByLength(value, 12)}</span>
			}
		},
		{
			value: 'createdByName',
			title: '创建人',
			render: (value: string) => {
				return <span style={{ color: '#333333' }}>{value}</span>
			}
		},
		{
			value: 'createdTime',
			title: '创建时间',
			render: (value: string) => {
				return <span>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'}</span>
			}
		}
	]
	const planColumns: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '商品型号',
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode'
		},
		{
			title: '调整前计划数量',
			dataIndex: 'adjustBeforePlannedQty'
		},
		{
			title: '调整数量',
			dataIndex: 'adjustQty'
		},
		{
			title: '调整后数量',
			dataIndex: 'adjustAfterPlannedQty'
		}
	]
	const planColumns2 = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '商品型号',
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode'
		},
		{
			title: '计划数量',
			dataIndex: 'adjustQty'
		},
		{
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod'
		}
	]
	const projectColumns: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '商品型号',
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode'
		},
		{
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '计划数量',
			dataIndex: 'adjustQty',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '已下单数量',
			dataIndex: 'orderedQty',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '未下单数量',
			dataIndex: 'unorderedQty',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		}
	]
	const infoConf = [
		{
			label: '关联商机',
			value: 'opptyInfoName'
		},
		{
			label: '商机编码',
			value: 'opptyInfoCode'
		},
		{
			label: '合同信息',
			value: 'contractInfo',
			render: (e: number) => dict?.order_month_plan_adjust_relation_contract_info[e]
		}
	]
	// const submit = () => {
	// 	formRef.current?.validateFields().then((res: any) => {
	// 		setSubmitLoading(true)
	// 		completeTask({
	// 			actionName: '审批',
	// 			actionType: res.actionType,
	// 			content: res.content,
	// 			processInstanceId: todoTask.processInstanceId,
	// 			taskId: todoTask.taskId
	// 		})
	// 			.then(() => {
	// 				setSubmitLoading(false)
	// 				message.success('提交成功')
	// 				navigate(`/admin/order-management/monthly`)
	// 			})
	// 			.finally(() => {
	// 				setSubmitLoading(false)
	// 			})
	// 	})
	// }
	const cancel = () => {
		navigate(`/admin/order-management/monthly`)
	}

	return (
		<>
			<div className={modules.header} style={{ width: '100%' }}>
				<div className={modules['header-top']}>
					<div className={modules.name}>
						<>
							<div className={modules.title}>
								<Tooltip
									overlayClassName={'oppty-title'}
									placement={'bottom'}
									title={<span style={{ color: '#333' }}>订单编号</span>}
									color={'#fff'}
								>
									<div className={modules.txt}>
										{dict?.order_product_line[headData?.productLine]} - 调整详情(
										{headData?.code})
									</div>
								</Tooltip>
							</div>
							<div
								className={modules.status}
								style={{
									backgroundColor: getAdjustStatusColor(+headData?.adjustStatus)
								}}
							>
								{dict?.order_month_plan_adjust_status[headData?.adjustStatus]}
							</div>
						</>
					</div>
					{headData.adjustStatus == 52 && type != 'approve' ? (
						<AuthWrapper permissionId="/admin/order-management/monthly/adjust/approve">
							<Button
								type="primary"
								ghost
								onClick={() =>
									navigate('/admin/order-management/monthly/adjust/approve', {
										state: { id: state.businessKey, processInstanceId: headData.processInstanceId }
									})
								}
							>
								审批
							</Button>
						</AuthWrapper>
					) : (
						''
					)}
				</div>
				<Row className={modules['header-cont']}>
					{baseConf(headData.adjustType == 1).map(({ value, title, render }, index) => (
						<Col
							span={title == '客户名称' || title == '创建时间' ? 5 : 3}
							key={index}
							className={`${modules.item} ${modules.line}`}
						>
							<div className={modules.title}>{title}</div>
							<div className={modules.cont}>
								{headData && (render ? render(headData[value]) : headData[value])}
							</div>
						</Col>
					))}
				</Row>
				{headData.adjustType == 2 ? (
					<>
						<TitleBar label="关联信息"></TitleBar>
						<div style={{ padding: '0 120px' }}>
							<Descriptions>
								{infoConf.map(i => (
									<Descriptions.Item
                                        key={i.label}
                                        label={i.label}
                                        styles={{
                                            label: {
                                                color: '#9D9D9D',
                                                fontWeight: 500
                                            }
                                        }}
									>
										{i.render?.(headData?.relationInfo?.[i.value]) ||
											headData?.relationInfo?.[i.value]}
									</Descriptions.Item>
								))}
								{headData.relationInfo?.contractFile && (
									<Descriptions.Item
										key={'222'}
										label={
											dict?.order_file_classification[
												headData.relationInfo?.contractFile.classification
											]
										}
										styles={{
                                            label: {
                                                color: '#9D9D9D',
                                                fontWeight: 500
                                            }
										}}
									>
										<span style={{ backgroundColor: '#f5f4fb', padding: '2px 6px' }}>
											{showFileStringByLength(headData?.relationInfo?.contractFile.name, 12)}
											<span
												style={{ marginLeft: ' 6px', color: '#503fa6', cursor: 'pointer' }}
												onClick={() =>
													downLoadFileFromID(
														{
															adjustId: state.businessKey,
															fileId: headData?.relationInfo?.contractFile.id
														},
														headData?.relationInfo?.contractFile.name,
														downLoadFile
													)
												}
											>
												<DownloadOutlined />
											</span>
										</span>
									</Descriptions.Item>
								)}
								{headData.relationInfo?.contractInfo == 1 && (
									<Descriptions.Item
                                        key={'222'}
                                        label="关联合同"
                                        styles={{
                                            label: {
                                                color: '#9D9D9D',
                                                fontWeight: 500
                                            }
                                        }}
									>
										<a>{showStringByLength(headData.relationInfo?.contractName, 16)}</a>
									</Descriptions.Item>
								)}
							</Descriptions>
						</div>
						<TitleBar label="调整明细"></TitleBar>
						<Table
							columns={projectColumns}
							rowKey={record => record.commodityId}
							dataSource={headData.projectDetailList}
							pagination={false}
						/>
					</>
				) : (
					<>
						<TitleBar label="调整明细"></TitleBar>
						<Collapse defaultActiveKey={['1']}>
							<Collapse.Panel
								key="1"
								showArrow={false}
								header={headData.adjustRange == 1 ? '计划内商品' : '增加新商品'}
							>
								<Table
									columns={headData.adjustRange == 1 ? planColumns : planColumns2}
									rowKey={record => record.commodityId}
									dataSource={headData.planDetailList}
									pagination={false}
								/>
							</Collapse.Panel>
						</Collapse>
					</>
				)}
			</div>
		</>
	)
}
