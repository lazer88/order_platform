import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Table, Tooltip, Row, Col, Tabs, Collapse, Space, Descriptions, Button } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import modules from './index.module.scss'
import { getDictInfo, showStringByLength } from '@/utils/common'
import { useResetState, useSetState } from '@shared/deps/ahooks'

import dayjs from '@shared/deps/dayjs'
import { planDetail, planDetailAdjustRecord, viewCommodityPage } from '@/api/order-management/monthly'
import { getAdjustStatusColor, getPlanStatusColor } from '@/views/order-management/monthly/const'
import AuthWrapper from '@/components/auth-wrapper'
import { STRUCTURE } from '@/utils/dict.handler'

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

type AdjustRecordItem = {
	adjustRange: number
	adjustStatus: number
	code: string
	createdBy: number
	createdByName: string
	createdTime: string
	id: number
	recordList: {
		adjustAfterPlannedQty: number
		adjustBeforePlannedQty: number
		adjustId: number
		adjustQty: number
		commodityCode: string
		commodityId: number
		commodityModel: string
	}[]
}
const dict = await getDictInfo(
	'order_month_plan_submit_type,order_month_plan_status,order_type,order_product_line,order_month_plan_adjust_status,order_month_plan_adjust_range',
	false,
	STRUCTURE.OBJECT_MAP
)
export default function index() {
	const { state } = useLocation()
	const navigate = useNavigate()
	const [headData, setHeadData] = useSetState<any>({})
	const [params, setParams] = useResetState({
		page: 1,
		size: 10
	})
	const [tableData, setTableData] = useSetState<Data>({
		loading: false,
		data: [],
		total: 0
	})
	const [adjustRecord, setAdjustRecord] = useState<AdjustRecordItem[]>([])
	useEffect(() => {
		if (state) {
			getHeadData(state?.businessKey)
			getAdjustRecord(state?.businessKey)
		}
	}, [])
	useEffect(() => {
		getCommodityData(state?.businessKey)
	}, [params])

	const getHeadData = (id: number) => {
		planDetail(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setHeadData(data)
				}
			})
			.finally(() => { })
	}
	const getCommodityData = (id: number) => {
		setTableData({ loading: true })
		const obj = {
			planId: id,
			...params
		}
		viewCommodityPage(obj)
			.then((res: any) => {
				const { code, data } = res
				const { records, total } = data
				if (code === '00000') {
					setTableData({
						loading: false,
						data: records,
						total
					})
				}
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}

	const getAdjustRecord = (id: number) => {
		planDetailAdjustRecord(id).then((res: any) => {
			const { code, data } = res
			if (code === '00000') {
				setAdjustRecord(data)
			}
		})
	}

	const baseConf = [
		{
			value: 'planMonthStr',
			title: '计划月份',
			render: (value: string) => {
				return <span style={{ fontWeight: 'bold' }}>{value ? dayjs(value).format('YYYY-MM') : ''}</span>
			}
		},
		{
			value: 'planEditionStr',
			title: '月计划版次',
			render: (value: string) => {
				return <span>{value}</span>
			}
		},
		{
			value: 'initPlannedTotalQty',
			title: '初始计划总量',
		},
		{
			value: 'planSubmitType',
			title: '提交类型',
			type: 'orderType',
			render: (value: string) => {
				return (
					<span style={{ color: '#333333' }}>
						{dict?.order_month_plan_submit_type[headData?.planSubmitType]}
					</span>
				)
			}
		},
		{
			value: 'customerName',
			title: '客户名称',
			render: (value: string) => {
				return <span style={{ color: '#333333' }}>{showStringByLength(value, 8)}</span>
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
		},
		{
			value: 'businessUpdatedTime',
			title: '更新时间',
			render: (value: string) => {
				return <span>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'}</span>
			}
		}
	]
	const columns: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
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
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '计划数量',
			dataIndex: 'plannedQty',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '已下单数量',
			dataIndex: 'appliedDeliveryQty',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '未下单数量',
			dataIndex: 'deliveryQty',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		}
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
										{dict?.order_product_line[headData?.productLine]} - 月计划 ({headData?.code})
									</div>
								</Tooltip>
							</div>
							<div
								className={modules.status}
								style={{
									backgroundColor: getPlanStatusColor(+headData?.planStatus)
								}}
							>
								{dict?.order_month_plan_status[headData?.planStatus]}
							</div>
						</>
					</div>
					{headData?.actionList?.includes('审批') ? (
						<AuthWrapper permissionId="/order-management/monthly/plan/approve">
							<Button
								type="primary"
								ghost
								onClick={() =>
									navigate('/order-management/monthly/plan/approve', {
										state: { businessKey: state?.businessKey, processInstanceId: headData.processInstanceId }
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
				<div className={modules['header-cont']}>
					{baseConf.map(({ value, title, render }, index) => {
						const isWideItem = title === '客户名称' || title === '创建时间' || title === '更新时间';
						return (
							<div
								key={index}
								className={`${modules.item} ${modules.line} ${isWideItem ? modules.wideItem : ''
									}`}
							>
								<div className={modules.title}>{title}</div>
								<div className={modules.cont}>
									{headData && (render ? render(headData[value]) : headData[value])}
								</div>
							</div>
						);
					})}
				</div>
				<Tabs
					items={[
						{
							key: '1',
							label: '计划明细',
							children: (
								<Table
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
							)
						},
						{
							key: '2',
							label: '调整记录',
							children: adjustRecord.length ? (
								<Collapse
									className={modules.collapse}
									expandIconPosition={'end'}
									defaultActiveKey={[1]}
								>
									{adjustRecord?.map((i, index) => (
										<Collapse.Panel
											key={index + 1}
											header={
												<Descriptions column={4} colon>
													<Descriptions.Item label="调整单号">
														{i.code}
														<div
															className={modules.status}
															style={{
																backgroundColor: getAdjustStatusColor(+i.adjustStatus),
																color: '#fff',
																padding: '0px 4px',
																fontSize: 12,
																marginLeft: 8
															}}
														>
															{dict?.order_month_plan_adjust_status[i.adjustStatus]}
														</div>
													</Descriptions.Item>
													<Descriptions.Item label="调整范围">
														{dict?.order_month_plan_adjust_range[i.adjustRange]}
													</Descriptions.Item>
													<Descriptions.Item label="创建人">
														{i.createdByName}
													</Descriptions.Item>
													<Descriptions.Item label="创建时间">
														{dayjs(i.createdTime).format('YYYY-MM-DD HH:mm:ss')}
													</Descriptions.Item>
												</Descriptions>
											}
										>
											<Table
												pagination={false}
												columns={[
													{
														title: '序号',
														dataIndex: 'id',
														width: 80,
														render: (text: string, record: DataType, index: number) => (
															<>{index + 1}</>
														)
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
														title: '调整前数量',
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
												]}
												dataSource={i.recordList}
											></Table>
										</Collapse.Panel>
									))}
								</Collapse>
							) : (
								'暂无记录'
							)
						}
					]}
				></Tabs>
			</div>
		</>
	)
}
