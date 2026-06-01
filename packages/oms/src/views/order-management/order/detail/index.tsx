import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useEffect, useState, useCallback, useRef, useMemo } from '@shared/deps/react'
import { Button, Tabs, Row, Col, Spin, Modal, Table, message, Tag, Popover, Steps, Timeline } from '@shared/deps/antd'
import Head from './components/head'
import Record from './components/record'
import MainRecord from './components/main-record'
import CommodityDetail from './components/commodity-detail'
import OrderInfo from './components/order-info'
import DeliverList from './components/deliver-list'
import PayRecord from './components/pay-record'
import Invoice from './components/invoice'

import {
	listOrderInfoTrajectory,
	orderMainDetail,
	secondOrderMainDetail
} from '@/api/order-management/order/order-detail'
import DeliverDetail from './components/deliver-detail'
import RelationInfo from './components/relation-info'
import AuthWrapper from '@/components/auth-wrapper'
import NoPer from '@/components/no-permission'
import CancelRecord from './components/cancel-record'

export default function index() {
	const [id, setId] = useState(0)
	const { pathname, state } = useLocation()
	const [headData, setHeadData] = useState<any>({})
	const [trendData, setTrendData] = useState<any>([])
	const [isSecondOrder, setIsSecondOrder] = useState<boolean>(pathname?.includes('second-order-management'))
	const ref = useRef<{ getPaylist: () => void }>()

	useEffect(() => {
		if (state?.businessKey) {
			setId(state?.businessKey)
			getHeadData(state?.businessKey)
			getTrendData(state?.businessKey)
		}
	}, [state])
	const tabList = useMemo(() => {
		let permissionUrl = isSecondOrder ? '/second-order-management/second-order' : '/order-management/order'
		let list = [
			{
				label: '商品明细',
				key: '1',
				dom: (
					<AuthWrapper permissionId={`${permissionUrl}/commodity-detail`} fillers={<NoPer />}>
						<CommodityDetail id={id} isSecondOrder={isSecondOrder} data={headData}></CommodityDetail>
					</AuthWrapper>
				)
			},
			{
				label: '发货情况',
				key: '2',
				dom: (
					<AuthWrapper permissionId={`${permissionUrl}/deliver-detail`} fillers={<NoPer />}>
						<DeliverDetail id={id}></DeliverDetail>
					</AuthWrapper>
				)
			},
			{
				label: '发货单',
				key: '3',
				dom: (
					<AuthWrapper permissionId={`${permissionUrl}/deliver-list`} fillers={<NoPer />}>
						<DeliverList id={id} isSecondOrder={isSecondOrder}></DeliverList>
					</AuthWrapper>
				)
			},
			{
				label: '关联信息',
				key: '4',
				dom: (
					<AuthWrapper permissionId={`${permissionUrl}/relation-info`} fillers={<NoPer />}>
						<RelationInfo
							id={id}
							orderType={headData.orderType}
							isSecondOrder={isSecondOrder}
						></RelationInfo>
					</AuthWrapper>
				)
			},
			{
				label: '发票信息',
				key: '5',
				dom: (
					<AuthWrapper permissionId={`${permissionUrl}/invoice`} fillers={<NoPer />}>
						<Invoice id={id}></Invoice>
					</AuthWrapper>
				)
			},
			{
				label: '订单轨迹',
				key: '6',
				dom: (
					<AuthWrapper permissionId={`${permissionUrl}/trajectory`} fillers={<NoPer />}>
						<Record trendData={trendData}></Record>
					</AuthWrapper>
				)
			},
			{
				label: '交易记录',
				key: '7',
				dom: (
					<AuthWrapper permissionId={`${permissionUrl}/pay-record`} fillers={<NoPer />}>
						<PayRecord id={id}></PayRecord>
					</AuthWrapper>
				)
			},
			{
				label: '取消记录',
				key: '8',
				dom: (
					<AuthWrapper permissionId={`${permissionUrl}/cancel-record`} fillers={<NoPer />}>
						<CancelRecord myRef={ref} id={id}></CancelRecord>
					</AuthWrapper>
				)
			}
		]
		// 如果不是商用空调&&订单类型，没有关联信息
		// 二类订单 4 && 产品线为1  才有关联信息
		let orderTypeArr = isSecondOrder ? [4] : [1, 2, 3, 5, 6]
		if (!(headData?.productLine === 1 && orderTypeArr.includes(headData?.orderType))) {
			list = list?.filter(v => v.key != '4')
		}
		if (headData?.haveOrderInvoiceInfo) {
			return list
		} else {
			return list?.filter(v => v.label != '发票信息')
		}
	}, [headData, trendData, isSecondOrder])

	const getHeadData = (id: number) => {
		const api = isSecondOrder ? secondOrderMainDetail : orderMainDetail
		api(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					data?.orderType == 4 && setIsSecondOrder(true)
					let headData = { ...data, ...data?.consigneeInfoDTO }
					setHeadData(headData)
				}
			})
			.finally(() => {})
	}
	const getTrendData = (id: number) => {
		listOrderInfoTrajectory({ orderId: id })
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setTrendData(data)
				}
			})
			.finally(() => {})
	}
	return (
		<>
			<Row>
				<Col span={24}>
					<Head
						headData={headData}
						type={1}
						isSecondOrder={isSecondOrder}
						onFinish={() => getHeadData(state?.businessKey)}
					></Head>
					<MainRecord
						trendData={trendData
							?.filter((i: { trajectoryType: number }) => i?.trajectoryType == 1)
							?.reverse()}
					></MainRecord>
					<div>
						<Tabs
							destroyOnHidden
							defaultActiveKey="1"
							items={tabList.map((item: any) => {
								return {
									label: item.label,
									key: item.key,
									children: item.dom
								}
							})}
						></Tabs>
					</div>
				</Col>
				{/*	<Col span={6} style={{ borderLeft: '1px solid #e6e6e6' }}>
					<Record trendData={trendData}></Record>
				</Col>*/}
			</Row>
		</>
	)
}
