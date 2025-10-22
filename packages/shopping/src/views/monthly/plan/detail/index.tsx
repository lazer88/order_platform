import { useEffect, useState } from '@shared/deps/react'
import { Tooltip, Tabs, Button, Space } from '@shared/deps/antd'
import modules from './index.module.scss'
import { getDictDetails, showStringByLength } from '@/utils/common'
import { useSetState } from '@shared/deps/ahooks'
import { useLocation, useNavigate } from 'react-router-dom'
import dayjs from '@shared/deps/dayjs'
import { monthPlanCancel, planDetail } from '@/api/monthly'
import { getPlanStatusColor } from '../../const'
import TopCount from '../../components/top-count'
import CommodityDetail from './components/commodity-detail'
import Record from './components/record'
import { useBoolean } from '@/hooks'
import CancelModal from '../../components/cancel-modal'
import { ObjectMapStructure } from '@/utils/dict.handler'
import ActionList from '../action-list'

const dict = await getDictDetails(
	'order_month_plan_adjust_status,order_month_plan_adjust_range,order_month_plan_status,order_month_plan_submit_type,order_product_line',
	false,
	ObjectMapStructure
)

interface ConfItem {
	value: string
	title: string
	render?: (value: string) => JSX.Element
}
export default function index() {
	const { state } = useLocation()
	const navigate: any = useNavigate()
	const [headData, setHeadData] = useSetState<any>({})
	const [cancelModal, onCancelModal] = useBoolean(false)
	const [loading, setLoading] = useBoolean(false)

	const monthlyId = state?.businessKey || state?.id
	useEffect(() => {
		if (state) {
			getHeadData(monthlyId)
		}
	}, [])
	const tabList = [
		{
			label: '计划明细',
			key: '1',
			dom: <CommodityDetail id={monthlyId}></CommodityDetail>
		},
		{
			label: '调整记录',
			key: '2',
			dom: <Record id={monthlyId} dict={dict}></Record>
		}
	]

	const getHeadData = (id: number) => {
		planDetail(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setHeadData(data)
				}
			})
			.finally(() => {})
	}

	const cancelOk = () => {
		setLoading.on()
		monthPlanCancel({ id: monthlyId })
			.then((res: any) => {
				getHeadData(monthlyId)
				onCancelModal.off()
				setLoading.off()
			})
			.finally(() => {
				setLoading.off()
			})
	}

	const baseConf: ConfItem[] = [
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
			render: (value: string) => {
				return <span>{value ?? 0}</span>
			}
		},
		{
			value: 'planSubmitType',
			title: '提交类型',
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
									// title={<span style={{ color: '#333' }}>订单编号</span>}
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
					<ActionList
						items={headData?.actionList?.filter((i: string) => i != '查看')}
						type={'button'}
						record={headData}
						activePane={'1'}
						onSuccess={() => getHeadData(monthlyId)}
					/>
				</div>
				{/* <TopCount baseConf={baseConf} headData={headData} /> */}
				<div className={modules['header-cont']}>
					{baseConf?.map(({ value, title, render }, index) => {
						const isWideItem = title === '客户名称' || title === '创建时间' || title === '更新时间'
						return (
							<div
								key={index}
								className={`${modules.item} ${modules.line} ${isWideItem ? modules.wideItem : ''}`}
							>
								<div className={modules.title}>{title}</div>
								<div className={modules.cont}>
									{headData && (render ? render(headData[value]) : headData[value])}
								</div>
							</div>
						)
					})}
				</div>
				<Tabs
					defaultActiveKey="1"
					items={tabList.map((item: { label: string; key: string; dom: JSX.Element }) => {
						return {
							label: item.label,
							key: item.key,
							children: item.dom
						}
					})}
				></Tabs>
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
