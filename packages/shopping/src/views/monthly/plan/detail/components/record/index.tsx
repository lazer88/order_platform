import { useEffect } from '@shared/deps/react'
import {  Collapse, Descriptions, Table } from '@shared/deps/antd'
import { useSetState } from '@shared/deps/ahooks'
import { ColumnsType } from '@shared/deps/antd'
import { viewAdjustRecordList } from '@/api/monthly'
import dayjs from '@shared/deps/dayjs'
import modules from '../../index.module.scss'
import { deepCopy } from '@/utils/common'
import { getAdjustStatusColor } from '@/views/monthly/const'
import SpinLoading from '@/components/spin-loading'
import NoData from '@/components/no-data'

interface Data {
	loading: boolean
	recordData: recordType[]
	total: number
}
interface recordType {
	code: number
	area: string
	createBy: string
	createTime: number
	status: string | number
	list: DataType[]
}

interface DataType {
	commodityId: number
	code?: string
	adjustFrontQty?: string
	adjustQty?: number
	finallyQty?: number
}

interface props {
	id: number
	dict: any
}

export default function index(props: props) {
	const { id, dict } = props
	const [tableData, setTableData] = useSetState<Data>({
		loading: false,
		recordData: [],
		total: 0
	})

	useEffect(() => {
		if (id) {
			getRecordList(id)
		}
	}, [id])
	const getRecordList = (id: number) => {
		setTableData({ loading: true })

		viewAdjustRecordList(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setTableData({
						loading: false,
						recordData: data
					})
				}
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}

	const topConf = [
		{
			label: '调整单号',
			name: 'code',
			render: (value: string, data: any) => {
				return (
					<>
						<span style={{ fontWeight: 'bold' }}>
							{value} {dict?.order_month_plan_adjust_status[value]}
						</span>
						<div
							style={{
								backgroundColor: getAdjustStatusColor(+data.adjustStatus),
								color: '#fff',
								padding: '0px 4px',
								fontSize: 12,
								marginLeft: 8
							}}
						>
							{dict?.order_month_plan_adjust_status[data.adjustStatus]}
						</div>
					</>
				)
			}
		},
		{
			label: '调整范围',
			name: 'adjustRange',
			render: (value: number) => {
				return <span>{dict?.order_month_plan_adjust_range[value]}</span>
			}
		},
		{
			label: '创建人',
			name: 'createdByName'
		},
		{
			label: '创建时间',
			name: 'createdTime',
			render: (value: number) => {
				return <span>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'}</span>
			}
		}
	]
	const getColumns = (adjustRange: string | number) => {
		const columns: ColumnsType<any> = [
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
			...(adjustRange == 1
				? [
						{
							title: '调整前数量',
							dataIndex: 'adjustBeforePlannedQty',
							render: (text: number, record: DataType) => <>{text ? text : 0}</>
						},
						{
							title: '调整数量',
							dataIndex: 'adjustQty',
							render: (text: number, record: DataType) => <>{text ? text : 0}</>
						},
						{
							title: '调整后数量',
							dataIndex: 'adjustAfterPlannedQty',
							render: (text: number, record: DataType) => <>{text ? text : 0}</>
						}
				  ]
				: [
						{
							title: '计划数量',
							dataIndex: 'adjustQty',
							render: (text: number, record: DataType) => <>{text ? text : 0}</>
						}
				  ])
		]
		return columns
	}
	
	return (
		<>
			{tableData.loading ? (
				<SpinLoading />
			) : (
				<>
					{tableData?.recordData.length > 0 ? (
						<Collapse className={modules.collapse} expandIconPosition={'end'} defaultActiveKey={[1]}>
							{tableData?.recordData?.map((item: any, index: number) => (
								<Collapse.Panel
									key={index + 1}
									header={
										<Descriptions  column={4} colon>
											{topConf.map(
												(i: {
													label: string
													name: string
													render?: (e: any, data?: any) => void
												}) => {
													return (
														<Descriptions.Item
															key={i.label}
															label={i.label}
															style={{ paddingBottom: 0 }}
														>
															{item &&
																(i.render
																	? i.render(item[i.name], item)
																	: item[i.name])}
														</Descriptions.Item>
													)
												}
											)}
										</Descriptions>
									}
								>
									<Table
										columns={getColumns(item.adjustRange)}
										dataSource={item.recordList}
										rowKey={(record: any) => record.id}
										pagination={false}
									/>
								</Collapse.Panel>
							))}
						</Collapse>
					) : (
						<NoData style={{ height: '400px' }}></NoData>
					)}
				</>
			)}
		</>
	)
}
