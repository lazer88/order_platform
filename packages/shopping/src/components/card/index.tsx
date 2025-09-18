import { Button, Select, Tabs, message } from '@shared/deps/antd'
import { useMemo, useState } from '@shared/deps/react'
import modules from './index.module.scss'
import OverLine from '../overLine'
import NumberControl from '../number-control'
import { toPrice } from '@/utils/common'
import { addCartBesidesCart, getCateNum } from '@/api/shopping-cart'
import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setShoppingCartNum } from '@/store/features/counter'
import Icon from '@ant-design/icons'
import CardCustomerAdd from '../card-customer-add'
import { useBoolean } from '@/hooks'
import NoSrc from '@/assets/images/no-src.svg'
import { customCheck } from '@/api/detail'
import PurchaseBtn, { changeToSaleType } from '@/views/home/components/purchase-btn'
import { isNull } from '@shared/deps/lodash'
import { cx } from '@shared/deps'
import { BUSINESS_CLASSIFICATION, IGoodsSpecificationListItem } from '@/interface/purchase-list'
import SpecSelect from '@/views/home/components/spec-select'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { PRODUCTION_CODE_STATUS } from '@/views/home/components/search-list/config'
import { LinkPrecise } from '@/router'
export interface DataType {
    price: string
    priceId?: number //返利商品
	deliveryPeriod: number
	unit: string
	commodityId: number
	commoditySaleType?: number
	// onSale: boolean
	attribute: number
	isCustomizable: boolean
	isMonthPlanModel: boolean
	isPriceVisible: boolean
	channelOutletsId: number
	commodityCode: string
	commodityMajorPicture: string
	commodityModel: string
	commodityName: string
	isAddedGroup: boolean
	stockDisplay: string
    applicationDimension: number
    productLineValue?: string
    priceRelationId: number
	specificationList: IGoodsSpecificationListItem[]
    businessClassification: BUSINESS_CLASSIFICATION
}

const icon = () => (
	<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path
			d="M1.16675 1.75H2.91675L4.66675 8.16667H10.5001L12.2501 1.75"
			stroke="white"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<path d="M6.125 3.5H9.625" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
		<path d="M7.875 1.75V5.25" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
		<path
			d="M5.54175 12.25C6.025 12.25 6.41675 11.8582 6.41675 11.375C6.41675 10.8918 6.025 10.5 5.54175 10.5C5.0585 10.5 4.66675 10.8918 4.66675 11.375C4.66675 11.8582 5.0585 12.25 5.54175 12.25Z"
			stroke="white"
		/>
		<path
			d="M10.2083 12.25C10.6915 12.25 11.0833 11.8582 11.0833 11.375C11.0833 10.8918 10.6915 10.5 10.2083 10.5C9.725 10.5 9.33325 10.8918 9.33325 11.375C9.33325 11.8582 9.725 12.25 10.2083 12.25Z"
			stroke="white"
		/>
	</svg>
)

const iconCustom = () => (
	<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path d="M2 4H12" stroke="white" strokeLinecap="round" />
		<path d="M2 10H12" stroke="white" strokeLinecap="round" />
		<path
			d="M5 5.5C5.82843 5.5 6.5 4.82843 6.5 4C6.5 3.17157 5.82843 2.5 5 2.5C4.17157 2.5 3.5 3.17157 3.5 4C3.5 4.82843 4.17157 5.5 5 5.5Z"
			fill="#503FA6"
			stroke="white"
		/>
		<path
			d="M9 11.5C9.82843 11.5 10.5 10.8284 10.5 10C10.5 9.17157 9.82843 8.5 9 8.5C8.17157 8.5 7.5 9.17157 7.5 10C7.5 10.8284 8.17157 11.5 9 11.5Z"
			fill="#503FA6"
			stroke="white"
		/>
	</svg>
)

export default ({ item }: { item: DataType }) => {
	const [state, setState] = useState<any>({ num: 1 })
	const dispatch = useDispatch()
	const [showModal, modal] = useBoolean()
    const addCart = useMemoizedFn(() => {
		const data = {
            commodityId: item.commodityId,
            commodityPriceId: item.priceId || specData?.priceId,
            num: state.num,
			commodityCustomType: '1',
			commodityPriceType: item.priceId || specData?.priceId? 4: 1,
            productionCodeId: specData?.productionCodeId
		}
		addCartBesidesCart(data).then((res: any) => {
			if (res.code == '00000') {
				message.success('已成功加入购物车')
				getCateNum().then((res: { data: any }) => {
					dispatch(setShoppingCartNum(res.data.total))
				})
			} else {
				message.error(res.msg)
			}
		})
	})
	const [specData, setSpecData] = useState<{
		price?: string
		isAddedGroup?: boolean
        productionCodeId?: number
        priceId?: number
	}>()

	const hasDimension = useMemo(() => {
		// 1为指定生产编码
		return item.applicationDimension === 1 && item.specificationList?.length
	}, [item])

	const renderPrice = useMemo(() => {
		const hasDimension = item.applicationDimension === PRODUCTION_CODE_STATUS.APPOINT && item.specificationList?.length
		let price = hasDimension ? specData?.price : item.price

		if (isNull(price)) {
			return '暂无价格'
		}
		return <>￥{!item.isPriceVisible ? '--.--' : toPrice(Number(price))}</>
	}, [item, specData])

	// 规格切换
	const handleChangeSpec = useMemoizedFn(value => {
		setSpecData(value)
	})

	const renderSpecList = useMemo(() => {
		// 指定生产用编码
		if (item.applicationDimension === 1 && item.specificationList?.length) {
			return (
				<div className={modules['card-spec']}>
					<span>规格：</span>
					<SpecSelect
						onChange={handleChangeSpec}
						className={modules['card-spec-select']}
						specList={item.specificationList}
					/>
				</div>
			)
		}
	}, [item])

	return (
		<LinkPrecise
			className={modules['card']}
			target={`commodityId-${item.commodityId}`}
			to={`/detail?id=${item.commodityId}`}
			style={{
                cursor: 'pointer'
            }}
		>
			<div className={modules['info-container']}>
				{item.isMonthPlanModel ? <div className={modules['month-plan']}>月计划机型</div> : ''}
				<img className="lazy" width={300} height={169} data-src={item.commodityMajorPicture || NoSrc} />
				<div className="flex-between flex-v-center">
					<div className={modules[`attribute-tag${item.attribute}`]}>
						{item.attribute == 1 ? '标品' : '非标'}
					</div>
					<div className={modules['flex']}>
						{/* <div className={modules['del']}>￥{toPrice(Number(item.price))}</div> */}
						<div className={modules['price']}>{renderPrice}</div>
					</div>
				</div>
				<h5>
					<OverLine autoWidth>{item.commodityName}</OverLine>
				</h5>
				<div className={modules['flex-between']}>
					{item.commodityModel ? <div className={modules['model']}>{item.commodityModel}</div> : <div></div>}
				</div>

				{renderSpecList}
				<div className={modules['flex-between']}>
					<div className={modules['stock']}>
						库存：
						<span>{item.stockDisplay || '-'}</span>
					</div>
					<div className={modules['deliveryPeriod']}>
						供货期:
						<span>{item.deliveryPeriod || '-'}</span>天
					</div>
				</div>
			</div>
			<div className="flex-between">
				<div className={cx('flex-between flex-v-center', modules['card-num'])}>
					数量：
					<NumberControl
						value={1}
						onChange={(val: number) => {
							setState((prev: any) => ({
								...prev,
								num: val
							}))
						}}
					/>
				</div>
				<div className="flex-between">
					<PurchaseBtn
						className={`${modules['purchase-btn']}`}
						isAdd={hasDimension ? specData?.isAddedGroup : item.isAddedGroup}
						disabled={item.isMonthPlanModel}
						type="icon"
						data={{
                            commodityId: item.commodityId,
                            priceId: item.priceId || specData?.priceId,
                            priceType: item.priceId || specData?.priceId? 4: undefined,
							saleType: changeToSaleType(item.businessClassification, item.attribute),
							model: item.commodityModel,
							code: item.commodityCode,
                            productionCodeId: specData?.productionCodeId
						}}
					/>
					{item.isCustomizable && (
						<Button
							className={`${modules['button']} ${modules['button-sm']}  `}
							style={{
								background: '#503FA6',
								marginRight: 4
							}}
							onClick={e => {
								e.preventDefault()
								customCheck(item?.commodityId)
									.then((res: any) => {
										const { code, data, msg } = res
										if (code === '00000') {
											if (data) {
												modal.on()
											} else {
												message.error('此商品已不可定制')
											}
										}
									})
									.catch((err: any) => {
										message.error(err.msg)
									})
							}}
						>
							<Icon component={iconCustom} />
							定制
						</Button>
					)}
					<Button
						className={`${modules['button']} ${modules['button-orange']} ${
							!item.isCustomizable ? modules['button-lg'] : modules['button-sm']
						}  `}
						disabled={item.isMonthPlanModel}
						onClick={e => {
							e.preventDefault()
							state.num > 0 && addCart()
						}}
					>
						<Icon style={{ color: item.isMonthPlanModel ? '#666' : '#fff' }} component={icon} />
						加购
					</Button>
				</div>
			</div>
			{showModal && (
				<CardCustomerAdd
					open={showModal}
					onClose={() => modal.off()}
					isUserCustom={false}
					{...item}
					isShoppingCart={true}
				/>
			)}
		</LinkPrecise>
	)
}
