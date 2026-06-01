import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Table, Tooltip, Row, Col, Space, Button } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import modules from '../../plan/detail/index.module.scss'
import { getDictDetails, showStringByLength } from '@/utils/common'
import { useSetState } from '@shared/deps/ahooks'

import dayjs from '@shared/deps/dayjs'
import { adjustCancel, adjustDetail, downloadFile } from '@/api/monthly'
import { getAdjustStatusColor } from '../../const'
import TopCount from '../../components/top-count'
import TitleBar from '@/components/title-bar'
import CancelModal from '../../components/cancel-modal'
import { useBoolean } from '@/hooks'
import { FormDatas } from '@/views/order-center/order/detail/components/common'
import { getOppColumns } from './const'
import { ObjectMapStructure } from '@/utils/dict.handler'

type Data = {
	data: DataType[]
}
type DataType = {
	commodityId: number
	commodityCode?: string
	deliveryPeriod?: string
	plannedQty?: number
	orderedQty?: number
	unorderedQty?: number
}

const dict = await getDictDetails(
	'order_month_plan_adjust_relation_contract_info,order_month_plan_adjust_type,order_month_plan_adjust_status,order_product_line',
	false,
	ObjectMapStructure
)

export default function index({ type }: { type?: string }) {
	const { state } = useLocation()
	const navigate = useNavigate()
	const [headData, setHeadData] = useSetState<any>({})
	const [tableData, setTableData] = useSetState<Data>({
		data: []
	})
	const [cancelModal, onCancelModal] = useBoolean(false)
	const [loading, setLoading] = useBoolean(false)
	const [oppData, setOppData] = useSetState<any>({})
	const monthlyId = state?.businessKey || state?.id

	useEffect(() => {
		if (state) {
			getHeadData(monthlyId)
		}
	}, [state])

	const getHeadData = (id: number) => {
		adjustDetail(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setHeadData(data)
					setOppData(data.relationInfo)
					setTableData({
						data: data.adjustType == 1 ? data.planDetailList : data.projectDetailList
					})
				}
			})
			.finally(() => {})
	}
	const cancelOk = () => {
		setLoading.on()
		adjustCancel({ id: monthlyId })
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					onCancelModal.off()
					getHeadData(monthlyId)
				}
			})
			.finally(() => {})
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
			value: 'adjustType',
			title: '调整类型',
			render: (value: string) => {
				return (
					<span style={{ color: '#333333' }}>{dict?.order_month_plan_adjust_type[headData?.adjustType]}</span>
				)
			}
		},
		{
			value: 'adjustChangeQty',
			title: '变动量',
			render: (value: number) => {
				return <span style={{ color: '#333333' }}>{value ?? 0}</span>
			}
		},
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

	const getColumns = (type: number | string) => {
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
			...(type == '1'
				? [
						{
							title: '调整前计划数量',
							dataIndex: 'adjustBeforePlannedQty',
							render: (text: number, record: DataType) => <>{text ? text : 0}</>
						},
						{
							title: '调整数量',
							dataIndex: 'adjustQty',
							render: (text: number, record: DataType) => <>{text ? text : 0}</>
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
							render: (text: number, record: DataType) => <>{text ? text : 0}</>
						},
						{
							title: '供货期(天)',
							dataIndex: 'deliveryPeriod',
							render: (text: number, record: DataType) => <>{text ? text : 0}</>
						}
				  ])
		]
		return columns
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
										{dict?.order_product_line[headData?.productLine]} - 调整详情 ({headData?.code})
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
					<Space size={16}>
						{headData?.adjustStatus == 23 && (
							<>
								<Button
									danger
									onClick={() => navigate('/monthly/submit-adjust', { state: { id: monthlyId } })}
								>
									编辑
								</Button>
								<Button onClick={() => onCancelModal.on()}>取消</Button>
							</>
						)}
					</Space>
				</div>

				<TopCount baseConf={baseConf} headData={headData} />
				{headData.adjustType == 2 && (
					<>
						<TitleBar label="关联信息" />
						<FormDatas columns={getOppColumns(dict, oppData, monthlyId)} datas={oppData} />
					</>
				)}
				<TitleBar label="调整明细" />
				{headData.adjustType == 1 && (
					<div
						style={{
							background: '#f5f4fb',
							border: '1px solid #ecebf0',
							borderTopLeftRadius: '9px',
							borderTopRightRadius: '9px',
							paddingLeft: '10px',
							padding: '10px'
						}}
					>
						{headData.adjustRange == '1' ? '计划内商品' : '增加新商品'}
					</div>
				)}

				<Table
					columns={getColumns(headData.adjustRange)}
					rowKey={record => record.commodityId}
					dataSource={tableData.data}
					pagination={false}
				/>
			</div>
			<CancelModal
				cancelModal={cancelModal}
				loading={loading}
				onCancel={() => onCancelModal.off()}
				cancelOk={cancelOk}
			/>
		</>
	)
}
