import useLocation from '@/hooks/use-location'
import React, { useEffect, useState, useCallback, useRef, useMemo } from '@shared/deps/react'
import { Button, Tabs, Row, Col, Spin, Modal, Table, message, Tag, Popover } from '@shared/deps/antd'
import Head from './components/head'
import Record from './components/record'
import CommodityDetail from './components/commodity-detail'
import OrderInfo from './components/order-info'
import DeliverList from './components/deliver-list'
import PayOrder from './components/pay-order'
import { useSearchParams } from 'react-router-dom'
import { getOrderMianDetail } from '@/api/order'
import { useSetState } from '@shared/deps/ahooks'
import { listOrderInfoTrajectory } from '@/api/order/detail'
import DeliverDetail from './components/deliver-detail'
import RelationInfo from './components/relation-info'
import Invoice from './components/invoice'
import Progress from './components/progress'
import { getDictDetails } from '@/utils/common'
import { ObjectMapStructure } from '@/utils/dict.handler'
import CancelRecord from './components/cancel-record'
const dict = await getDictDetails(
	`order_status,order_type,order_product_line,order_delivery_method,tool_shipping_address_info_address_type,order_warehouse_info,
	order_delivery_status,finance_wallet_account_type`,
	false,
	ObjectMapStructure
)
export default function index() {
	console.log('useLocation()', useLocation(), dict)
	const [search, setSearch] = useSearchParams()
	const [id, setId] = useState(0)
	const [activeKey, setActiveKey] = useState<number>(1)
	const { state, pathname }: any = useLocation()
	const productRef = useRef<any>()
	const [detail, setDetail] = useSetState<any>({})
	const [trendData, setTrendData] = useState<any>([])
	const ref = useRef<{ getPaylist: () => void }>()
	console.log(state, 'state')
	const orderId = state?.businessKey || state?.id

	useEffect(() => {
		console.log('ppppppppppppppppp', search.get('id'), state)
		if ((state?.businessKey || state?.id || search.get('id')) && pathname == '/order-center/order/detail') {
			setId(orderId || search.get('id'))
			getDetail()
			getTrendData(orderId || search.get('id'))
		}
	}, [state])
	console.log(activeKey)

	const tabList = useMemo(() => {
		console.log('activeKey', detail)
		console.log('ref', ref)

		let list = [
			{
				label: <span style={{ color: '#333', fontWeight: activeKey == 1 ? 'bold' : '' }}>商品明细</span>,
				key: 1,
				dom: <CommodityDetail id={id} detail={detail}></CommodityDetail>
			},
			// {
			// 	label: '订单信息',
			// 	key: '2',
			// 	dom: <OrderInfo id={id}></OrderInfo>
			// },
			{
				label: <span style={{ color: '#333', fontWeight: activeKey == 3 ? 'bold' : '' }}>发货情况</span>,
				key: 3,
				dom: <DeliverDetail myRef={productRef} id={id}></DeliverDetail>
			},
			{
				label: <span style={{ color: '#333', fontWeight: activeKey == 4 ? 'bold' : '' }}>发货单</span>,
				key: 4,
				dom: <DeliverList id={id} detail={detail} dict={dict}></DeliverList>
			},
			{
				label: <span style={{ color: '#333', fontWeight: activeKey == 5 ? 'bold' : '' }}>关联信息</span>,
				key: 5,
				dom: <RelationInfo id={id} detail={detail}></RelationInfo>
			},
			// {
			// 	label: <span style={{ color: '#333', fontWeight: activeKey == 6 ? 'bold' : '' }}>发票信息</span>,
			// 	key: 6,
			// 	dom: <Invoice id={id}></Invoice>
			// },
			{
				label: <span style={{ color: '#333', fontWeight: activeKey == 7 ? 'bold' : '' }}>订单轨迹</span>,
				key: 7,
				dom: <Record trendData={trendData}></Record>
			},
			{
				label: <span style={{ color: '#333', fontWeight: activeKey == 8 ? 'bold' : '' }}>交易记录</span>,
				key: 8,
				dom: <PayOrder myRef={ref} id={id}></PayOrder>
			},
			{
				label: <span style={{ color: '#333', fontWeight: activeKey == 9 ? 'bold' : '' }}>取消记录</span>,
				key: 9,
				dom: <CancelRecord myRef={ref} id={id}></CancelRecord>
			}
		]
		// 如果不是商用空调&&订单类型，没有关联信息
		if (!(detail?.productLine === 1 && [1, 2, 3, 4, 5, 6].includes(detail?.orderType))) {
			list = list?.filter(v => v.key != 5)
		}
		if (detail?.haveOrderInvoiceInfo) {
			return list
		} else {
			return list?.filter(v => v.key != 6)
		}
	}, [detail, activeKey, trendData])
	// 更新商品明细中的商品信息 用于订单修改配送信息后更新商品显示数据
	const updateOrderList = () => {
		console.log(productRef)
		productRef?.current?.getProductList()
	}
	const getDetail = async (getNewTrend?: boolean, updatePayList?: boolean) => {
		let res: any = await getOrderMianDetail(orderId || search.get('id'))
		if (res.code === '00000') {
			setDetail(res.data)
		}
		if (getNewTrend) {
			getTrendData(orderId || search.get('id'))
		}
		if (updatePayList) {
			ref?.current?.getPaylist()
		}
	}

	const getTrendData = (id: number) => {
		listOrderInfoTrajectory({ orderId: id })
			.then((res: any) => {
				let { code, data } = res
				if (code === '00000') {
					setTrendData(data)
				}
			})
			.finally(() => {})
	}

	return (
		<>
			<Row gutter={16} style={{ margin: 0 }}>
				<Col span={24}>
					<Head
						detail={detail}
						dict={dict}
						setDetail={setDetail}
						updateOrderList={updateOrderList}
						getDetail={getDetail}
					></Head>
					<Progress
						list={trendData?.filter((v: { trajectoryType: number }) => v?.trajectoryType == 1).reverse()}
					></Progress>
					<div>
						<Tabs
							destroyOnHidden
							defaultActiveKey="1"
							onChange={e => setActiveKey(Number(e))}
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
				{/* <Col span={6} style={{ borderLeft: '1px solid #e6e6e6' }}>
					<Record trendData={trendData}></Record>
				</Col> */}
			</Row>
		</>
	)
}
