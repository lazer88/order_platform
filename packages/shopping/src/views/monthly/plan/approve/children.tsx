import { useEffect, useRef, useState, useContext } from '@shared/deps/react'
import { Table, Row, Col, Space, Button, message } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import modules from './index.module.scss'
import { getDictDetails, showStringByLength } from '@/utils/common'
import { useSetState } from '@shared/deps/ahooks'
import { useLocation, useNavigate } from 'react-router-dom'
import dayjs from '@shared/deps/dayjs'
import { monthPlanApprovalDetail } from '@/api/monthly'
import TitleBar from '@/components/title-bar'
import { AContext } from '@/components/approval'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { PContextProps } from '@/views/order-center/order/approve/interface'

const dict = await getDictDetails(
	'order_month_plan_submit_type,order_month_plan_approval_status,order_type,order_product_line',
	false,
	ObjectMapStructure
)

export default function index(props: Partial<PContextProps>) {
	const { onUpdateConfig } = props
	const navigate = useNavigate()
	const { state } = useLocation()
	const [headData, setHeadData] = useSetState<any>({})
	const { taskKey, toggle, onAsyncInit } = useContext(AContext)

	useEffect(() => {
		if (state.businessKey) {
			toggle?.()
			onAsyncInit?.()
				.then(() => {
					getHeadData(state?.businessKey)
				})
				.finally(toggle)
		}
	}, [])

	useEffect(() => {
		console.log(taskKey, 'taskKey33333')
		const params = taskKey
			? {
					okButtonProps: {
						value: undefined
					},
					cancelButtonProps: {
						value: undefined
					}
			  }
			: {
					okButtonProps: {
						show: false
					},
					cancelButtonProps: {
						value: '关闭'
					}
			  }
		onUpdateConfig?.(params)
	}, [taskKey])
	const getHeadData = (id: number) => {
		monthPlanApprovalDetail(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setHeadData(data)
				}
			})
			.finally(() => {})
	}

	const baseConf = [
		{
			value: 'createdByName',
			title: '创建人',
			render: (value: string) => {
				return <span style={{ color: '#333333' }}>{value}</span>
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
			value: 'planMonthStr',
			title: '计划月份',
			render: (value: string) => {
				return <span>{value ? dayjs(value).format('YYYY-MM') : ''}</span>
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
			value: 'createdTime',
			title: '创建时间',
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
			render: (text: string, record: any, index: number) => <>{index + 1}</>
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
			title: '计划数量',
			dataIndex: 'plannedQty',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		},
		{
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		}
	]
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
								<div className={modules.txt}>
									计划单号: {headData?.code} ({dict?.order_product_line[headData?.productLine]})
								</div>
							</div>
						</>
					</div>
				</div>
				<Row className={modules['header-cont']}>
					{baseConf.map(({ value, title, render }, index) => (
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
				<div style={{ marginBottom: 16 }}>
					<TitleBar label="商品明细" />
					<Table
						columns={columns}
						rowKey={record => record.commodityId}
						dataSource={headData.commodityList}
						pagination={false}
					/>
				</div>
			</div>
		
		</>
	)
}
