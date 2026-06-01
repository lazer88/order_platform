import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { Button, Spin, Tabs } from '@shared/deps/antd'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { useEffect, useState, useRef } from '@shared/deps/react'
import ListTable from './components/list-table'
import { getCartDetail, getCateNum, submitCheck, getSpecifiedPricesList } from '@/api/shopping-cart'
import { DictHandler, getDictDetails, showStringByLength, toPrice } from '@/utils/common'

import ResultModal, { IProps } from '@/components/result-modal'
import { submitOrder } from '@/api/order'
import Header from '@/components/layouts/components/header'
import modules from '@/components/layouts/style.module.scss'
import ScrollBar from 'react-custom-scrollbars'
import { useMemoizedFn, useRequest, useUpdateEffect } from '@shared/deps/ahooks'
import ShoppingCartEmpty from '@/assets/images/shopping-cart-empty.png'
import { DataType } from './components/list-table'
import Styles from './index.module.scss'
import { ShoppingCartOutlined } from '@/assets/images/icons'
import { getPurchaseRefundPricesList, getPurchaseSpecifiedPricesListV2 } from '@/api/purchase-list'
import { updateHeaderCartNum } from '@/components/layouts/components/header/config'

const dict = await getDictDetails('commodity_sale_type,commodity_product_line,commodity_attribute', false)

export default () => {
	// const [list, setList] = useState([])
	const locations = useLocation()
	const [items, setItems] = useState<{ label: string; key: string; children: any }[]>([])
	const [submitLoading, setSubmitLoading] = useState<boolean>(false)
	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'> | null>(null)
	const tableRef = useRef<any>()
	const navigate = useNavigate()
	const [activeKey, setActiveKey] = useState<string>('1')
	// 商品id集合
	const [goodsIDList, setGoodsIDList] = useState<any[]>([])
	// 有指定价或者有返利价的商品id集合
	const [specifiedPricesList, setSpecifiedPricesList] = useState<{ commodityId: number; productionCodeId: number }[]>(
		[]
	)
	function getData(activeKey?: string) {
		if (!activeKey) {
			return Promise.resolve()
		}
		return new Promise(resolve => {
			getCartDetail({ commoditySaleType: activeKey }).then(res => {
				const productIDArr = res.data.map((item: any) => {
					return item.detailVOList.map((i: any) => {
						return {
							commodityId: i.cartCommodityInfoVO.id,
							productionCodeId: i.productionCodeId
						}
					})
				})
				setGoodsIDList([].concat(...productIDArr))
				resolve(
					res.data.map((o: any) => ({
						children: o.detailVOList,
						commodityKey: o.productLine + 's',
						productLine: o.productLine
					}))
				)
			})
		})
	}
	const { data, loading, refresh } = useRequest(
		() => {
			updateHeaderCartNum()
			return getData(activeKey)
		},
		{
			refreshOnWindowFocus: true,
			refreshDeps: [activeKey]
		}
	)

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
		getCateNum().then(({ data }) => {
			const { numVOList } = data ?? {}
			const items = dict?.commodity_sale_type
				?.map((i: any) => ({
					label: `${i.label} (${
						numVOList?.find((o: { num: number; saleType: string }) => o.saleType == i.value)?.num
					})`,
					key: i.value,
					children: ''
				}))
				.sort((a: any, b: any) => a.key - b.key)
				.filter(
					(i: any) => numVOList?.find((o: { num: number; saleType: string }) => o.saleType == i.key)?.num > 0
				) // 务必填写 key
			items && setItems(items)
		})
	}
	useUpdateEffect(() => {
		setActiveKey(items[0]?.key)
	}, [items.length])
	useEffect(() => {
		getDic()
	}, [])

	const handleSubmit = () => {
		setSubmitLoading(true)
		submitCheck({
			cartCommodityDTOList: tableRef?.current?.list.map((i: any) => ({
				commodityId: i.commodityId,
				commodityCustomType: i.commodityCustomType,
				commodityKey: i.commodityKey,
				attribute: i.attribute,
				num: i.num,
				userCustomizationFlag: i.isUserCustom,
				specifiedPriceId: i.priceType === 1 ? null : i.specifiedPriceId,
				displayName: i.displayName,
				productionCodeId: i.productionCodeId,
				model: i.model,
				title: i.title,
				code: i.code
			}))
		})
			.then(res => {
				if (res.data.failWarning) {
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
								dataIndex: 'model'
							},
							{
								title: '商品编码',
								dataIndex: 'code'
							},
							{
								title: '规格',
								dataIndex: 'displayName',
								render: (v: string) => (v ? showStringByLength(v, 12) : '--')
							},
							{
								title: '原因',
								dataIndex: 'failMsg'
							}
						],
						single: true,
						warnMsg: res.data.failWarning,
						failList: res.data.failInfoVOList,
						title: '结算确认',
						description: '结算商品',
						footer: [
							<Button type="primary" ghost onClick={() => setResultData(null)}>
								取消
							</Button>,
							<Button
								type="primary"
								onClick={() => {
									const list = tableRef?.current?.list?.filter(
										(i: any) =>
											!res.data.failInfoVOList
												?.map((o: any) => o.commodityKey)
												.includes(i.commodityKey)
									)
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
					submitConfirm(tableRef?.current?.list)
				}
			})
			.finally(() => {
				setSubmitLoading(false)
			})
	}
	useEffect(() => {
		getDic()
	}, [data])
	const submitConfirm = (list: object[]) => {
		const data: any = ([] = list.map((o: any) => ({
			actualPaymentPrice:
				o.price === '暂无价格' ||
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
				o.price === '暂无价格' ||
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
			priceRelationId: o.priceRelationId,
			productionCode: o.productionCode,
			displayName: o.displayName,
			commoditySpecifications: o.propertyList ? JSON.stringify(o.propertyList) : null
		})))
		const orderType = Number(activeKey) === 3 ? 4 : Number(activeKey) // activeKey 3 是二类订单
		submitOrder({
			commodityList: data,
			placeOrderType: 1,
			orderSource: 1,
			orderType: orderType
		}).then((res: any) => {
			if (res.code == '00000') {
				// message.success('订单创建成功')
				navigate('/order-center/order/create', {
					state: {
						key: res.data.orderSettleKey,
						placeOrderType: 1,
						orderType: orderType,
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
		<>
			<div style={{ backgroundImage: 'linear-gradient(180deg, #f3f0ff 0%, white 100%)' }}>
				<div style={{ width: '1352px', margin: '0 auto' }}>
					<Header className={modules['header']} />
				</div>
			</div>

			<div className={Styles['shopping-bar']}>
				<span className={Styles['shopping-bar-icon']}>
					<ShoppingCartOutlined />
				</span>
				购物车
			</div>
			<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 138px)' }}>
				<div className="flex-center">
					<div style={{ width: 1320 }}>
						<Tabs activeKey={activeKey} items={items} onChange={e => setActiveKey(e)} />
						<Spin spinning={loading}>
							{items.length == 0 ? (
								<div
									className="flex-center flex-v-center"
									style={{ flexDirection: 'column', width: '100%', paddingTop: 300 }}
								>
									<img width={250} style={{ marginBottom: 16 }} src={ShoppingCartEmpty} />
									<b>购物车还是空的，快去加购~</b>
								</div>
							) : (
								<ListTable
									handleSubmit={handleSubmit}
									saleType={activeKey}
									onRefresh={refresh}
									refs={tableRef}
									list={data as DataType[]}
									submitLoading={submitLoading}
									specifiedPricesList={specifiedPricesList}
								/>
							)}
						</Spin>
					</div>

					{!!resultData && (
						<ResultModal visible={!!resultData} {...resultData} onOk={() => setResultData(null)} />
					)}
				</div>
			</ScrollBar>
		</>
	)
}
