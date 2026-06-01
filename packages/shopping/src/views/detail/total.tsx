import { useEffect, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Typography, Button, InputNumber, message, Form, Space } from '@shared/deps/antd'
import { PlusOutlined, MinusOutlined, EditOutlined, PayCircleOutlined, ShoppingCartOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import modules from './header.module.scss'
import { toPrice } from '@/utils/common'
import { buyNowCheck, customCheck, orderSettle } from '@/api/detail'
import { addCartBesidesCart } from '@/api/shopping-cart'
import { useBoolean } from '@/hooks'
import CustomerAdd from '@/components/customer-add'
import { PriceInfo, Specification } from './header'
import PurchaseBtn, { changeToSaleType } from '../home/components/purchase-btn'
import { updateHeaderCartNum } from '@/components/layouts/components/header/config'
interface props {
	data: any
	priceInfo: PriceInfo | null
	dict: any
	specification: Specification | null
}
export default function Index(props: props) {
	const { data, priceInfo, dict, specification } = props
	const navigate = useNavigate()
	const [number, setNumber] = useState<number>(1)
	const [totalPrice, setTotalPrice] = useState<number | null>(null)
	const [open, onOpen] = useBoolean(false)
	const [showNoPrice, onShowNoPrice] = useBoolean(true)

	useEffect(() => {
		let noPrice = !data.onSale || (priceInfo && Object.keys(priceInfo).length == 0)
		noPrice ? onShowNoPrice.on() : onShowNoPrice.off()
		noPrice == undefined && onShowNoPrice.on()
	}, [data, priceInfo])
	useEffect(() => {
		priceInfo &&
			Object.keys(priceInfo).length != 0 &&
			priceInfo?.price != '' &&
			setTotalPrice(+number * +priceInfo.price)
	}, [number, data, priceInfo])
	useEffect(() => {
		setNumber(1)
	}, [priceInfo])
	const handleIncrease = () => {
		number < 99999 && setNumber(+number + 1)
	}
	const handleDecrease = () => {
		number > 1 && setNumber(+number - 1)
	}

	const getOrderType = (businessClassification: number, attribute: number): number => {
		if (businessClassification === 2) {
			return 4
		}
		const attributeMap = new Map([
			[1, 1],
			[2, 2]
		])
		return attributeMap.get(attribute) || 1 // 默认值为 1
	}
	const onBuy = () => {
		const obj = {
			commodityId: data.commodityId,
			orderQuantity: number,
			...(specification?.id ? { productionCodeId: specification.id } : {}) //如果以规格维度进行立即购买 增加生产用编码id
		}
		buyNowCheck(obj)
			.then((res: any) => {
				if (res.code == '00000') {
					if (res.data) {
						const commodityList = [
							{
								actualPaymentPrice: priceInfo?.price,
								commodityCode: data.code,
								commodityId: data.commodityId,
								commodityModel: data.model,
								commodityTotalQty: number,
								commodityPrice: priceInfo?.price,
								productLine: data.productLine,
								deliveryPeriod: data.deliveryPeriod,
								commodityPriceType: priceInfo?.type,
								commodityAttribute: data.attribute,
								isCustomize: false, //商详购买是非定制
								productionCodeId: specification?.id ?? '', //生产用编码id
								productionCode: specification?.code ?? '', //生产用编码
								displayName: specification?.displayName ?? '', //展示名称
								commoditySpecifications: specification?.propertyList
									? JSON.stringify(specification?.propertyList)
									: '', //商品规格（JSON数组格式：[{"name":"","value":""}]）
								...(priceInfo?.type !== undefined && [3, 4].includes(priceInfo?.type)
									? { specifiedPriceId: priceInfo?.id }
									: {}), //指定价、返利价传价格表id
								...(priceInfo?.type !== undefined && [4].includes(priceInfo?.type)
									? { priceRelationId: priceInfo?.priceRelationId }
									: {}) // 返利价明细id
							}
						]

						orderSettle({
							commodityList,
							placeOrderType: 1,
							orderSource: 1,
							orderType: getOrderType(+props?.data?.businessClassification, +props?.data?.attribute)
						})
							.then((res: any) => {
								const { code, data, msg } = res
								if (code === '00000') {
									const { orderSettleKey, supplier, supplierName, consignee, supplierOutletsId } =
										data
									// placeOrderType：1-渠道下单，2-代客下单
									// orderType：1-标准订单
									navigate(toPath('/order-center/order/create'), {
										state: {
											placeOrderType: 1,
											orderType: getOrderType(
												+props?.data?.businessClassification,
												+props?.data?.attribute
											),
											key: orderSettleKey,
											supplier,
											supplierName,
											consignee,
											supplierOutletsId
										}
									})
								}
							})
							.catch(() => {})
					}
				}
			})
			.catch((err: any) => {
				message.error(err.msg)
			})
	}
	const addCart = () => {
		const obj = {
			commodityId: data.commodityId,
			num: number,
			commodityCustomType: 1, //非定制加购，即普通加购
			commodityPriceType: priceInfo?.type,
			...(priceInfo?.type !== undefined && [3, 4].includes(priceInfo?.type)
				? { commodityPriceId: priceInfo?.id }
				: {}), //指定价、返利价传价格表id
			...(specification?.id ? { productionCodeId: specification.id } : {})
		}
		addCartBesidesCart(obj)
			.then((res: any) => {
				const { code, data, msg } = res
				if (code === '00000') {
					message.success('已成功加入购物车')
					updateHeaderCartNum()
				} else {
					message.error(msg)
				}
			})
			.catch((err: any) => {
				message.error(err.msg)
			})
	}
	const goCustomer = () => {
		customCheck(data?.commodityId)
			.then((res: any) => {
				const { code, data, msg } = res
				if (code === '00000') {
					if (data) {
						onOpen.on()
					} else {
						message.error('此商品已不可定制')
					}
				}
			})
			.catch((err: any) => {
				message.error(err.msg)
			})
	}
	return (
		<>
			<Form disabled={!data.onSale}>
				<div className={modules.total}>
					<div>
						合计：
						<span className={modules['total-price']}>
							{!showNoPrice && <span style={{ fontSize: '16px' }}>￥</span>}
							{showNoPrice ? '--' : data?.isPriceVisible ? totalPrice && toPrice(totalPrice) : '--.--'}
						</span>
					</div>
					<div>
						价格类型：
						<span className={modules['total-cate']}>
							{priceInfo?.type && data.onSale && dict?.commodity_price_type
								? dict?.commodity_price_type[priceInfo?.type]
								: '暂无价格'}
						</span>
					</div>
					<div className={modules.mount}>
						数量
						<div>
							<Button type="text" onClick={handleDecrease}>
								<MinusOutlined />
							</Button>
							<InputNumber
								value={number}
								min={0}
								max={99999}
								onChange={value => value && setNumber(value)}
							/>
							<Button type="text" onClick={handleIncrease}>
								<PlusOutlined />
							</Button>
						</div>
						<div>
							单位：<span className={modules.unit}>{data.unit}</span>
						</div>
					</div>
				</div>
				<div className={modules.bot}>
					<div className={modules.le}>
						{+data.businessClassification !== 2 && data.isCustomizable && (
							<Button
								icon={<EditOutlined />}
								size={'large'}
								disabled={!data.onSale}
								onClick={() => goCustomer()}
								style={{
									borderColor: data.onSale ? '' : '#EBEBED',
									color: data.onSale ? '' : '#9D9D9D'
								}}
							>
								我要定制
							</Button>
						)}
					</div>
					<Space size={16} className={modules.btn}>
						<PurchaseBtn
							data={{
								saleType: changeToSaleType(data.businessClassification, data.attribute),
								code: data.code,
								commodityId: data.commodityId,
								model: data.model,
								priceId: priceInfo?.id,
								priceType: priceInfo?.type,
								productionCodeId: specification?.id ?? undefined
							}}
							isAdd={data.isAddedRegularPurchaseGroup}
							btnStyle={{
								background: data.onSale && !data.isMonthPlanModel ? '' : '#EBEBED',
								color: data.onSale && !data.isMonthPlanModel ? '' : '#9D9D9D'
							}}
							type="btn"
							disabled={!data.onSale || data.isMonthPlanModel}
						/>
						<Button
							icon={<ShoppingCartOutlined />}
							size={'large'}
							type="link"
							disabled={!data.onSale || data.isMonthPlanModel}
							className={`${modules.lg} ${modules.cart}`}
							style={{
								background: data.onSale && !data.isMonthPlanModel ? '' : '#EBEBED',
								color: data.onSale && !data.isMonthPlanModel ? '' : '#9D9D9D'
							}}
							onClick={() => addCart()}
						>
							加入购物车
						</Button>
						<Button
							icon={<PayCircleOutlined />}
							size={'large'}
							type="link"
							disabled={!data.onSale || data.isMonthPlanModel}
							className={`${modules.lg} ${modules.buy}`}
							style={{
								background: data.onSale && !data.isMonthPlanModel ? '' : '#EBEBED',
								color: data.onSale && !data.isMonthPlanModel ? '' : '#9D9D9D'
							}}
							onClick={() => onBuy()}
						>
							立即购买
						</Button>
					</Space>
				</div>
			</Form>
			<CustomerAdd
				open={open}
				commodityPriceType={priceInfo?.type}
				commodityPriceId={priceInfo?.id}
				attribute={data.attribute}
				commodityId={data.commodityId}
				commodityModel={data.model}
				commodityCode={data.code}
				userCustomizationFlag={data.userCustomizationFlag}
				onClose={() => onOpen.off()}
			></CustomerAdd>
		</>
	)
}
