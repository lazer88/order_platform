import useLocation from '@/hooks/use-location'
import React, { useEffect, useState, useCallback, useRef } from '@shared/deps/react'
import {
	Button,
	Tabs,
	Row,
	Col,
	Spin,
	Modal,
	Table,
	message,
	Tag,
	Popover,
	Descriptions,
	Space
} from '@shared/deps/antd'
import Head from './components/head'
import OrderInfo from './components/order-info'
import PayOrder from './components/pay-order'
import Track from './components/track'
import { useSearchParams } from 'react-router-dom'
import { getDeliveryDetail, getDeliveryInfoTrajectory, getDeliveryInvoiceInfo } from '@/api/send-out-goods/send-order'
import { useBoolean, useSetState } from '@shared/deps/ahooks'
import { getDictDetails, showFileStringByLength } from '@/utils/common'
import Progress from './components/progress'
import { ObjectMapStructure } from '@/utils/dict.handler'
import style from './index.module.scss'
import { cx } from '@shared/deps'
import { CloseOutlined } from '@ant-design/icons'
import ScrollBar from '@/components/scroll-bar'
import RejectReason from './components/reject-reason'
import CancelRecord from './components/cancel-record'
import AuthWrapper from '@/components/auth-wrapper'
import NoPer from '@/components/no-permission'
import CancelRecordV2 from './components/cancel-record-v2'

const { TabPane } = Tabs
interface ItabList {
	label: string
	key: string
	dom: JSX.Element
}
const dict = await getDictDetails(
	`commodity_price_type,order_delivery_status,order_type,order_status,order_delivery_method,finance_price_application_scene_type,
	tool_shipping_address_info_address_type,order_product_line,order_delivery_type,finance_invoice_type,order_delivery_detail_status,order_warehouse_info,finance_wallet_account_type,commodity_attribute`,
	false,
	ObjectMapStructure
)

export default function index() {
	const { state }: any = useLocation()
	const [search, setSearch] = useSearchParams()
	const [detail, setDetail] = useSetState<any>({})
	const productRef = useRef<any>()
	const payOrderRef = useRef<any>()
	const [activePane, setActivePane] = useState<string>('1')
	const [tabList, setTabList] = useState<ItabList[]>([])
	const [trendData, setTrendData] = useState<any[]>([])
	const [failMsgOpen, setFailMsgOpen] = useSetState({ open: false, id: 0 })

	const detailsInfo = [
		{
			name: '发票类型',
			value: 'invoiceType',
			render: (val: any) => {
				return dict.finance_invoice_type[val?.['invoiceType'] ?? '']
			}
		},
		{ name: '发票抬头', value: 'invoiceTitle' },
		{
			name: '纳税人识别号',
			value: 'taxpayerCode',
			render: (val: any) => {
				return showFileStringByLength(val?.['taxpayerCode'], 12)
			}
		},
		{ name: '收票人', value: 'ticketCollector' },
		{ name: '联系电话', value: 'contactPhone' },
		{ name: '收票邮箱', value: 'invoiceEmail' },
		{
			name: '收票地址',
			value: 'Address',
			render: (val: any) =>
				`${val.provinceName ?? ''}${val.cityName ?? ''}${val.areaName ?? ''}${val.detailAddress ?? ''}`
		}
	]
	const [detailsInfos, setDetailsInfos] = useState<{ [key: string]: string | number }>({})

	useEffect(() => {
		if (state?.id || search.get('id')) {
			getDetail()
			getDeliveryInvoiceInfo(state?.id || search.get('id')).then(res => {
				setDetailsInfos(res.data)
			})
			getTrendData()
		}
		if (search.get('tab')) {
			setActivePane(search.get('tab') || '1')
		}
	}, [])

	const getTrendData = async () => {
		let res: any = await getDeliveryInfoTrajectory({ orderDeliveryInfoId: state?.id || search.get('id') })
		console.log(res)
		setTrendData(res.data)
	}
	// update 是否更新发货轨迹和交易记录信息
	const getDetail = async (update?: boolean) => {
		let res: any = await getDeliveryDetail({ orderId: state?.id || search.get('id') })
		console.log(res)
		if (res.code === '00000') {
			// res.data.receiptConfirmationFile = JSON.stringify([{ fileName: '货确认函.doc', fileUrl: 'www.baidu.com' }])
			// res.data.rejectReason = '驳回信息22222'
			setDetail(res.data)
		}
		if (update) {
			getTrendData()
			payOrderRef?.current?.getPayRecord()
		}
	}
	// 更新商品明细中的商品信息 用于订单修改配送信息后更新商品显示数据
	const updateOrderList = () => {
		console.log(productRef)
		productRef?.current?.getProductList()
	}
	useEffect(() => {
		setTabList([
			{
				label: '发货轨迹',
				key: '1',
				dom: <Track trendData={trendData} detail={detail} setDetail={setDetail} getDetail={getDetail}></Track>
			},
			{
				label: '商品明细',
				key: '2',
				dom: <OrderInfo detail={detail} dict={dict} myRef={productRef}></OrderInfo>
			},
			// {
			// 	key: '3',
			// 	label: '发票信息',
			// 	dom: (
			// 		<>
			// 			<Descriptions column={3}>
			// 				{detailsInfo.map((i, index: number) => (
			// 					<Descriptions.Item
			// 						key={index}
			// 						contentStyle={{ color: '#333' }}
			// 						label={
			// 							<div style={{ color: '#9D9D9D', width: '150px', textAlign: 'end' }}>
			// 								{i.name}
			// 							</div>
			// 						}
			// 					>
			// 						{i.render ? i.render(detailsInfos) : detailsInfos[i.value] ?? ''}
			// 					</Descriptions.Item>
			// 				))}
			// 			</Descriptions>
			// 		</>
			// 	)
			// },
			{
				label: '交易记录',
				key: '4',
				dom: <PayOrder detail={detail} myRef={payOrderRef}></PayOrder>
			},
			{
				label: '取消记录',
				key: '8',
				dom: (
					<AuthWrapper permissionId={`/send-out-goods/send-order/cancel-record`} fillers={<NoPer />}>
						<CancelRecordV2 id={detail?.id}></CancelRecordV2>
					</AuthWrapper>
				)
			}
		])
	}, [detail, trendData])

	const openRejectModal = (id: number) => {
		setFailMsgOpen({ open: true, id: id })
	}

	return (
		<>
			<div className={style.content}>
				<Head detail={detail} dict={dict} getDetail={getDetail} updateOrderList={updateOrderList}></Head>
				<div className={style.box}>
					<div style={{ width: failMsgOpen.open ? 'calc(100% - 400px)' : '100%', transition: '0.3s' }}>
						<Progress list={detail?.trajectoryDTOList} openRejectModal={openRejectModal} />
						<Tabs
							activeKey={activePane}
							defaultActiveKey="1"
							tabBarStyle={{ color: '#333', marginTop: '16px' }}
							items={tabList.map((item: any) => {
								return {
									label: item.label,
									key: item.key,
									children: item.dom
								}
							})}
							onChange={(key: string) => {
								setActivePane(key)
							}}
						/>
					</div>
					<RejectReason
						failMsgOpen={failMsgOpen.open}
						id={failMsgOpen.id}
						onClose={() => setFailMsgOpen({ open: false })}
						list={detail?.trajectoryDTOList}
					/>
				</div>
			</div>
		</>
	)
}
