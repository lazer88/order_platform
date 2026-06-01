import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { Button, Spin, Tabs } from '@shared/deps/antd'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { useEffect, useState, useRef, ElementRef, useMemo, useLayoutEffect } from '@shared/deps/react'
import { getDictDetails, showStringByLength, toPrice } from '@/utils/common'

import ResultModal, { IProps } from '@/components/result-modal'
import { submitOrder } from '@/api/order'
import Header from '@/components/layouts/components/header'
import modules from '@/components/layouts/style.module.scss'
import { useMap, useMemoizedFn, useRequest } from '@shared/deps/ahooks'
import ShoppingCartEmpty from '@/assets/images/shopping-cart-empty.png'
import { IconSettle } from '../shopping-cart/components/list-table'
import Icon from '@ant-design/icons'
import PurchaseListTable from './components/list-table'

import Styles from './index.module.scss'
import {
	getPurchaseGoodsList,
	getPurchaseRefundPricesList,
	getPurchaseSpecifiedPricesList,
	getPurchaseSpecifiedPricesListV2,
	purchaseSettleCheck
} from '@/api/purchase-list'
import { PurchaseOutlined } from '@/assets/images/icons'
import { ICommodityCheckListItem } from '@/interface/purchase-list'
import { isNull } from '@shared/deps/lodash'
import { PURCHASE_SPLIT } from './config'
import ScrollBar from '@/components/scroll-bar'

const dict = await getDictDetails('commodity_sale_type,commodity_product_line,commodity_attribute', false)

export default () => {
	// const [list, setList] = useState([])
	const locations = useLocation()
	const [items, setItems] = useState<{ label: string; key: string; children: any }[]>([])
	const [submitLoading, setSubmitLoading] = useState<boolean>(false)
	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'> | null>(null)
	const tableRef = useRef<ElementRef<typeof PurchaseListTable>>(null)
	const navigate = useNavigate()
	const [activeKey, setActiveKey] = useState<string>('1')
	const contentRef = useRef<HTMLDivElement>(null)
	// 商品id集合
	const [goodsIDList, setGoodsIDList] = useState<{ commodityId?: number; productionCodeId?: number }[]>([])
	// 有指定价的商品id集合
	const [specifiedPricesList, setSpecifiedPricesList] = useState<{ commodityId: number; productionCodeId: number }[]>(
		[]
	)
	const [selectList, setSelectList] = useState<any>([])

	const [goodsMap] = useMap<string, any>()
	// 中间容器高度
	const [contentHeight, setContentHeight] = useState<number>(0)

	const resizeEvent = useMemoizedFn(() => {
		if (contentRef.current?.clientHeight) {
			setContentHeight(contentRef.current?.clientHeight)
		}
	})

	useEffect(() => {
		if (contentRef.current?.clientHeight) {
			setContentHeight(contentRef.current?.clientHeight)
		}
		window.addEventListener('resize', resizeEvent)
		return () => {
			window.removeEventListener('resize', resizeEvent)
		}
	}, [])

	function getData(activeKey?: string) {
		return new Promise(resolve => {
			getPurchaseGoodsList(activeKey).then(res => {
				const productIDArr = res.data.groupList.map(item => {
					return item.commodityList.map(i => {
						return {
							commodityId: i.commodityId,
							productionCodeId: i.productionCodeId
						}
					})
				})
				setGoodsIDList(productIDArr.flat())
				resolve(
					res.data.groupList.map(o => {
						let data
						if (!o.commodityList.length) {
							// 空数据渲染
							data = [
								{
									empty: true,
									parentGroupName: o.name,
									groupId: o.id
								}
							]
						} else {
							data = o.commodityList.map((item, index) => {
								const selectKey = `${o.id}${PURCHASE_SPLIT}${item.commodityKey}`
								const goods = {
									...item,
									cartCommodityInfoVO: {
										// priceRender组件需要用到
										code: item.code,
										attribute: item.attribute,
										deliveryPeriod: item.deliveryPeriod,
										id: item.commodityId,
										mainPicture: item.mainPicture,
										model: item.model,
										title: item.title,
										unit: item.unit
									},
									groupId: o.id,
									selectRowKeyId: selectKey, // 用于分组
									parentGroupName: o.name,
									index: index + 1
								}
								goodsMap.set(selectKey, goods)
								return goods
							})
						}

						return {
							commodityList: data,
							id: o.id,
							commodityKey: o.id + 's',
							groupName: o.name,
							selectRowKeyId: o.id
						}
					})
				)
			})
		})
	}

	const { data, loading, refresh } = useRequest<any, any[]>(() => getData(activeKey), {
		refreshOnWindowFocus: true,
		refreshDeps: [activeKey]
	})

	const apiGetSpecifiedPrice = useMemoizedFn(async () => {
		const res: {
			data: {
				commodityId: number
				productionCodeId: number
				specifiedPriceList: { commodityId: number; id: number; name: string; price: string; type: number }[]
			}[]
		} = await getPurchaseSpecifiedPricesListV2(goodsIDList)
		const { data } = res

		const commodityIdArr = data.map(item => {
			return {
				commodityId: item.commodityId,
				productionCodeId: item.productionCodeId
			}
		})
		return commodityIdArr
	})

	const apiGetRebatePrice = useMemoizedFn(async () => {
		const res: {
			data: {
				commodityId: number
				productionCodeId: number
				specifiedPriceList: { commodityId: number; id: number; name: string; price: string; type: number }[]
			}[]
		} = await getPurchaseRefundPricesList(goodsIDList)
		const { data } = res
		const commodityIdArr = data.map(item => {
			return {
				commodityId: item.commodityId,
				productionCodeId: item.productionCodeId
			}
		})
		return commodityIdArr
	})

	const _getSpecifiedPrices = useMemoizedFn(async () => {
		try {
			const specifiedPriceList = (await apiGetSpecifiedPrice()) ?? []
			const refundPriceList = (await apiGetRebatePrice()) ?? []
			setSpecifiedPricesList([...specifiedPriceList, ...refundPriceList])
		} catch (e) {
			console.log('e', e)
		}
	})

	useEffect(() => {
		_getSpecifiedPrices()
	}, [goodsIDList])

	const getDic = () => {
		const items = dict?.commodity_sale_type
			?.map((i: any) => ({
				label: `${i.label}`,
				key: i.value,
				children: ''
			}))
			.sort((a: any, b: any) => a.key - b.key)
		setItems(items)
		// getCateNum().then(({ data }) => {
		// 	const { numVOList } = data ?? {}
		// 	const items = dict?.commodity_sale_type
		// 		?.map((i: any) => ({
		// 			label: `${i.label} (${
		// 				numVOList?.find((o: { num: number; saleType: string }) => o.saleType == i.value)?.num
		// 			})`,
		// 			key: i.value,
		// 			children: ''
		// 		}))
		// 		.filter(
		// 			(i: any) => numVOList?.find((o: { num: number; saleType: string }) => o.saleType == i.key)?.num > 0
		// 		) // 务必填写 key
		// 	setItems(items)
		// })
	}

	useEffect(() => {
		if (items.length == 1) {
			setActiveKey(items[0]?.key)
		}
	}, [items])

	useEffect(() => {
		getDic()
	}, [])

	const handleSubmit = () => {
		setSubmitLoading(true)
		const commodityList: ICommodityCheckListItem[] = tableRef?.current?.list.map((i: any) => ({
			commodityKey: i.commodityKey,
			groupId: i.groupId,
			code: i.code,
			model: i.model,
			title: i.title,
			orderQuantity: i.num,
			productionCodeId: i.productionCodeId,
			displayName: i.displayName
		}))
		purchaseSettleCheck({
			saleType: activeKey,
			commodityList
		})
			.then(res => {
				if (res.data.failCommodityList) {
					setResultData({
						tableColumns: [
							{
								title: '序号',
								dataIndex: 'commodityId',
								render: (_: string, record: any, index: number) => index + 1
							},
							{
								title: '商品标题',
								dataIndex: 'title',
								width: 200,
								render: (_: string, record: any, index: number) => showStringByLength(_, 12)
							},
							{
								title: '型号',
								dataIndex: 'model',
								render: (v: string) => v || '--'
							},
							{
								title: '商品编码',
								dataIndex: 'code',
								render: (v: string) => v || '--'
							},
							{
								title: '规格',
								dataIndex: 'displayName',
								render: (v: string) => (v ? showStringByLength(v, 12) : '--')
							},
							{
								title: '原因',
								dataIndex: 'reason'
							}
						],
						single: true,
						warnMsg: '以下商品无法结算，请确认是否对其他已选商品进行结算',
						failList: res.data.failCommodityList,
						title: '结算确认',
						description: '结算商品',
						footer: [
							<Button type="primary" ghost onClick={() => setResultData(null)}>
								取消
							</Button>,
							<Button
								type="primary"
								onClick={() => {
									const repeatKeyList = new Set<number>()
									const list: any[] = tableRef.current?.list?.filter(
										(i: any) =>
											!res.data.failCommodityList
												?.map(o => {
													if (o.reason === '商品重复') {
														repeatKeyList.add(o.commodityKey)
													}
													return o.commodityKey
												})
												.includes(i.commodityKey)
									)
									// 有重复商品
									const repeatList = Array.from(repeatKeyList)
									if (repeatList.length) {
										repeatList.forEach(o => {
											const goods = tableRef.current?.list.find((i: any) => i.commodityKey === o)
											if (goods) {
												list.push(goods)
											}
										})
									}
									if (list?.length) {
										submitConfirm(list)
									} else {
										setResultData(null)
									}
								}}
							>
								确认
							</Button>
						]
					})
				} else {
					submitConfirm(tableRef.current?.list)
				}
			})
			.finally(() => {
				setSubmitLoading(false)
			})
	}
	useEffect(() => {
		getDic()
	}, [data])

	/** 计算件数 */
	const chosenGoodsNum: number = useMemo(() => {
		return selectList?.map((o: any) => o.num).reduce((prev: number, cur: number) => prev + cur, 0)
	}, [selectList])

	/** 计算价格 */
	const renderTotalPrice = useMemo(() => {
		const calcTotalPrice = selectList.map((o: any) => o.total).reduce((prev: number, cur: number) => prev + cur, 0)
		const conditionOne = selectList.findIndex(
			// 无基准价或定制商品
			(i: any) =>
				i.price === '暂无价格' ||
				isNull(i.price) ||
				(!i.hasStandardPrice && !i.hasSpecifiedPrice && !i.hasRebatePrice)
		)
		const conditionTwo = selectList.findIndex((i: any) => {
			return i.price === '--.--' || !i.isPriceVisible
		})
		const conditionThree = selectList.findIndex((i: any) => !i.onSale && i.price === '--')
		if (conditionOne > -1 || conditionThree > -1) {
			return (
				<span
					style={{
						fontSize: 20,
						color: '#F1761C',
						fontWeight: 600,
						marginRight: 64
					}}
				>
					暂无
				</span>
			)
		}
		if (conditionTwo > -1) {
			return (
				<span
					style={{
						fontSize: 20,
						color: '#F1761C',
						fontWeight: 600,
						marginRight: 64
					}}
				>
					￥--.--
				</span>
			)
		}
		return (
			<div
				style={{
					fontSize: '20px',
					color: '#F1761C',
					fontWeight: 600,
					marginRight: 64,
					display: 'flex',
					alignItems: 'baseline',
					lineHeight: '28px'
				}}
			>
				{`￥${toPrice(calcTotalPrice)}`}
				<div style={{ color: '#666', fontSize: '14px' }}>元</div>
			</div>
		)
	}, [selectList])

	const submitConfirm = (list: any[]) => {
		const data: any = ([] = list.map((o: any) => ({
			actualPaymentPrice:
				o.price == '暂无价格' ||
				(!o.hasStandardPrice && !o.hasSpecifiedPrice && !o.hasRebatePrice) ||
				o.commodityCustomType === 2
					? null
					: o.price,
			commodityAttribute: o.attribute,
			commodityCode: o.code,
			commodityId: o.commodityId,
			commodityKey: o.commodityKey,
			commodityModel: o.model,
			commodityPrice:
				o.price == '暂无价格' ||
				o.isCustomizable ||
				(!o.hasStandardPrice && !o.hasSpecifiedPrice && !o.hasRebatePrice) ||
				o.commodityCustomType === 2
					? null
					: o.price,
			commodityPriceType: o.priceType,
			commodityTotalQty: o.num,
			deliveryPeriod: o.deliveryPeriod === '--' ? null : o.deliveryPeriod,
			isCustomize: o.commodityCustomType == 2,
			productLine: o.productLine,
			specifiedPriceId: o.priceType === 1 ? null : o.specifiedPriceId,
			productionCodeId: o.productionCodeId,
			productionCode: o.productionCode,
			displayName: o.displayName,
			priceRelationId: o.priceRelationId, //返利价明细id
			commoditySpecifications: o.propertyList ? JSON.stringify(o.propertyList) : null
		})))
		const orderType = Number(activeKey) === 3 ? 4 : Number(activeKey) // activeKey 3 是二类订单
		submitOrder({
			commodityList: data,
			orderSource: 1,
			placeOrderType: 1,
			orderType
		}).then((res: any) => {
			if (res.code == '00000') {
				// message.success('订单创建成功')
				navigate('/order-center/order/create', {
					state: {
						key: res.data.orderSettleKey,
						placeOrderType: 1,
						orderType,
						supplierName: res.data.supplierName,
						supplier: res.data.supplier,
						consignee: res.data.consignee,
						supplierOutletsId: res.data.supplierOutletsId
					}
				})
			}
		})
	}

	return (
		<div className={Styles['purchase-wrapper']}>
			<ScrollBar style={{ height: '100%' }}>
				<div className={Styles['purchase-header']}>
					<div style={{ width: '1320px', margin: '0 auto' }}>
						<Header className={modules['purchase-header-dom']} />
					</div>
				</div>
				<div className={Styles['purchase-bar']}>
					<span className={Styles['purchase-bar-icon']}>
						<PurchaseOutlined />
					</span>
					常购清单
				</div>
				<div ref={contentRef} className={Styles['purchase-content']}>
					<div style={{ width: 1320 }}>
						<Tabs items={items} onChange={e => setActiveKey(e)} />
						<Spin spinning={loading}>
							{items.length == 0 ? (
								<div
									className="flex-center flex-v-center"
									style={{ flexDirection: 'column', width: '100%', paddingTop: 300 }}
								>
									<img width={250} style={{ marginBottom: 16 }} src={ShoppingCartEmpty} />
									<b>常购清单还是空的，快去加购~</b>
								</div>
							) : (
								<PurchaseListTable
									goodsMap={goodsMap}
									ref={tableRef}
									submitLoading={submitLoading}
									onRefresh={refresh}
									saleType={activeKey}
									list={data}
									specifiedPricesList={specifiedPricesList}
									contentHeight={contentHeight}
									setSelectList={setSelectList}
								/>
							)}
						</Spin>
					</div>

					{!!resultData && (
						<ResultModal visible={!!resultData} {...resultData} onOk={() => setResultData(null)} />
					)}
				</div>
			</ScrollBar>
			<div className={Styles['purchase-footer']}>
				<div className={Styles['purchase-footer-select']}>
					已选择
					<div className={modules['purchase-footer-select-color']}>{selectList?.length}</div>
					项，共
					<div className={modules['purchase-footer-select-color']}>{chosenGoodsNum} </div>件
					<div style={{ marginLeft: '64px' }}>总金额：</div>
					<span
						style={{
							fontSize: 20,
							color: '#F1761C',
							fontWeight: 600,
							marginRight: 64
						}}
					>
						{renderTotalPrice}
					</span>
				</div>
				<span className={Styles['purchase-footer-price']}></span>
				<Button
					loading={submitLoading}
					style={{
						width: 120,
						height: 28,
						background: 'linear-gradient(101deg,#ffc46b 0%, #ff9d2a 100%)',
						borderRadius: 2,
						color: '#fff',
						fontSize: 12,
						alignItems: 'center',
						borderColor: 'transparent'
					}}
					onClick={() => handleSubmit()}
					disabled={selectList?.length === 0}
				>
					<Icon component={IconSettle} />
					结算
				</Button>
			</div>
		</div>
	)
}
