import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useLocation } from 'react-router-dom'
import modules from './header.module.scss'
import { toPrice, getDictDetails, showStringByLength, DictHandler } from '@/utils/common'
import noPicture from '@/assets/images/noPicture.svg'
import Total from './total'
import { mallCommodityDetail } from '@/api/detail'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { Button, Descriptions, Divider, Modal } from '@shared/deps/antd'
import { useBoolean } from '@/hooks'

// const dict = await getDictDetails('commodity_price_type,commodity_attribute', false, 'object')

const keys = 'commodity_price_type,commodity_attribute'
const dict = await DictHandler(keys, { structure: 1 })

export type Specification = {
	id: number
	code: string
	displayName: string
	propertyList: Property[]
	priceInfoList: PriceInfo[]
}
type Property = {
	id: number
	name: string
	value: string
}
export type PriceInfo = {
	id: number
	type: number
	price: string
	name: string
	priceRelationId?: number
}

export default function Index() {
	const picRef: any = useRef()
	const { state, search } = useLocation()
	const [loading, setLoading] = useState(false)
	const [data, setData] = useState<any>({})
	const [picture, setPicture] = useState<string>('')
	const [propertyList, setPropertyList] = useState<Property[]>([])
	const [priceInfo, setPriceInfo] = useState<PriceInfo | null>(null)
	const [specificationsPriceInfoList, setSpecificationsPriceInfoList] = useState<any[]>([])
	const [priceIndex, setPriceIndex] = useState<number>(0)
	const [specification, setSpecification] = useState<Specification | null>(null)
	const [visible, setVisible] = useBoolean(false)

	useEffect(() => {
		let searchParams: any = new URLSearchParams(search)
		if (state) {
			init(state?.id)
		}
		if (searchParams.get('id')) {
			init(searchParams.get('id'))
		}

	}, [])
	const init = (id: number) => {
		setLoading(true)
		// 3，5：商品已上架的场景
		// 4、6：商品未上架的场景
		mallCommodityDetail(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setPicture(data.mainPicture)
					let obj = data.mainPicture ? data.mainPicture : noPicture
					data.subPictureList = [obj, ...data?.subPictureList]
					// 兼容处理
					if (data?.priceInfoList?.length == 0) {
						data.priceInfoList = null
					}
					// 商品有多规格 每个规格有对应的价格
					if (data?.specifications[0]) {
						setSpecification(data?.specifications[0])
						setSpecificationsPriceInfoList(data?.specifications[0]?.priceInfoList)
						setPriceInfo(data?.specifications[0]?.priceInfoList[0])
						setPropertyList(data?.specifications[0]?.propertyList)
					} else {
						// 没有多规格 
						data?.priceInfoList && data?.priceInfoList[0]?.id && setPriceInfo(data?.priceInfoList[0]) //价格
						data?.specifications[0]?.propertyList && setPropertyList(data?.specifications[0]?.propertyList) //规格
					}
					setData(data)
					setLoading(false)
				}
			})
			.finally(() => {
				setLoading(false)
			})
	}
	const specificationChange = (item: Specification) => {
		if (item?.priceInfoList?.length == 0) {
			setSpecificationsPriceInfoList([null])
		} else {
			item?.priceInfoList && setSpecificationsPriceInfoList(item?.priceInfoList)
		}
		setPriceIndex(0)
		setSpecification(item)
		setPriceInfo(item.priceInfoList[0])
		setPropertyList(item.propertyList)
	}

	const getPic = (picture: string) => { setPicture(picture) }
	const [translateX, setTranslateX] = useState(0)
	const maxTranslateX = picRef.current?.offsetWidth - 340
	const moveLeft = () => {
		if (translateX < 0) {
			setTranslateX(translateX + 340)
		}
	}
	const moveRight = () => {
		if (translateX > -maxTranslateX) {
			setTranslateX(translateX - 340)
		}
	}

	const PriceList: React.FC<{ isFold: boolean }> = ({ isFold }) => {
		let priceInfoList: PriceInfo[] = []
		let oldPriceInfo: Array<any> = specificationsPriceInfoList.length > 0 && specificationsPriceInfoList || data?.priceInfoList || [null]
		if (!(oldPriceInfo?.length == 0 && oldPriceInfo[0] == null)) {
			priceInfoList = isFold && priceIndex > 4 ? [priceInfo, ...oldPriceInfo,] : oldPriceInfo
		}
		// if (oldPriceInfo?.length == 0) {
		// 	priceInfoList.push({})
		// 	setPriceInfo(priceInfoList[0])
		// }
		return (
			<div className={modules.price}>
				{priceInfoList?.map((i: PriceInfo, index: number) => {
					return (
						<>
							{isFold && index == 5 ? (
								<div className={`${modules['content']} `} style={{ height: '74px', width: '33.33%' }}>
									<Button type="primary" ghost onClick={() => setVisible.on()}>
										查看全部价格
									</Button>
								</div>
							) : (
								<>
									{index < 6 && (
										<div
											className={`${modules['content']}  ${i == priceInfo ? modules['content-active'] : ''
												}  ${visible && i == priceInfo ? modules['folded'] : ''}`}
											style={{
												height: '74px',
												width: `${Array.isArray(oldPriceInfo) && oldPriceInfo?.length <= 3
													? 100 / oldPriceInfo?.length
													: 33.33
													}%`
											}}
											key={JSON.stringify(i)}
											onClick={() => {
												setPriceInfo(i)
												setPriceIndex(index)
											}}
										>
											{i?.name && (
												<div className={modules.name}>{showStringByLength(i.name, 6)}</div>
											)}
											<div className={modules.body}>
												<div
													className={`${modules['txt']}  ${i == priceInfo ? modules['txt-active'] : ''
														}  `}
												>
													{i?.type && data.onSale && dict?.commodity_price_type
														? dict?.commodity_price_type[i?.type]
														: '暂无价格'}
												</div>
												<div className={modules.number}>
													{!(!data.onSale || !i?.id) && <span style={{ fontSize: '16px' }}>￥</span>}
													{(!data.onSale || !i?.id)
														? '--'
														: data.isPriceVisible
															? toPrice(+i?.price)
															: '--.--'}
												</div>
											</div>
										</div>
									)}
								</>
							)}
						</>
					)
				})}
			</div>
		)
	}
	const MemoizedList = useMemo(() => PriceList, [priceInfo, data]);


	const isNumber = (str: string): boolean => {
		return !isNaN(Number(str)) && !isNaN(parseFloat(str));
	}
	const displayValue = (value: string) => {
		if (value === '' || value == null) {
			return '--'
		}
		return value
	}
	return (
		<>
			<div className={modules.header}>
				<div className={modules.body}>
					<div className={modules.left}>
						<div className={modules.picture}>
							{data.mainPicture ? <img src={picture} /> : <img className={modules.no} src={noPicture} />}
							{!data.onSale && (
								<div className={modules.overlay}>
									<span>已下架</span>
								</div>
							)}
							{data.isMonthPlanModel && (
								<div className={modules.monthly}>
									<span>月计划机型</span>
								</div>
							)}
						</div>

						<div className={modules.list}>
							{translateX < 0 && (
								<div className={`${modules.btn} ${modules.le}`} onClick={() => moveLeft()}>
									<LeftOutlined />
								</div>
							)}
							<div
								className={modules.box}
								style={{
									width:
										translateX > -maxTranslateX && translateX < 0
											? '86%'
											: translateX > -maxTranslateX || translateX < 0
											? '92%'
											: '100%'
								}}
							>
								<ul
									className={modules.bot}
									ref={picRef}
									style={{
										transform: `translateX(${translateX}px)`,
										transition: 'transform 0.3s ease-in-out'
									}}
								>
									{data.subPictureList?.map((i: any, index: number) => {
										return (
											<li
												key={index}
												className={`${modules.small} ${i == picture ? modules.active : ''}`}
												style={{
													marginRight: index == data.subPictureList?.length - 1 ? '0' : ''
												}}
												onClick={() => getPic(i)}
											>
												<img src={i} />
											</li>
										)
									})}
								</ul>
							</div>

							{translateX > -maxTranslateX && (
								<div className={`${modules.btn} ${modules.ri}`} onClick={() => moveRight()}>
									<RightOutlined />
								</div>
							)}
						</div>
					</div>
					<div className={modules.right}>
						<div>
							<div className={modules.top}>
								{data.attribute + '' && (
									<span
										className={modules.comm}
										style={{
											backgroundColor: data.attribute && data.attribute == 2 ? '#F1761C' : ''
										}}
									>
										{dict?.commodity_attribute?.[data.attribute + '']}
									</span>
								)}
								<div className={`${modules.title} ${modules.over}`}>
									{data.title ? data?.title : '暂无标题'}
								</div>
							</div>

							<h5 className={`${modules.desc} ${modules.over}`}>
								{data.description ? data?.description : ''}
							</h5>
						</div>
						<div className={modules.type}>
							<p><span className={modules.txt}>品牌名称： </span><span> {data.brand} </span></p>
							<p><span className={modules.txt}>商品编码： </span><span> {data.code ? data.code : '--'} </span></p>
							<p><span className={modules.txt}>商品型号：</span><span className={modules.model}>{data.model}</span></p>
							<p><span className={modules.txt}>供货期：</span><span>{data.onSale ? data.deliveryPeriod : '-'}天</span></p>
							<p>
								<span className={modules.txt}>库存：</span>
								<span className={isNumber(data?.stockDisplay) ? modules.stock : ''}
								>{data.onSale ? data?.stockDisplay : '--'}</span>
							</p>
							{data?.specifications?.length > 0 && (
								<div className={modules.proper}>
									<div className={modules.le}>商品规格：</div>
									<div className={modules.ri}>
										<ul>
											{data?.specifications?.map((i: Specification, index: number) => {
												return (
													<li
														key={index}
														className={i.propertyList == propertyList ? modules.active : ''}
														onClick={() => specificationChange(i)}
													>
														{showStringByLength(i.displayName || i.code, 10)}
													</li>
												)
											})}
										</ul>
									</div>
								</div>
							)}
						</div>
						<MemoizedList isFold={true}></MemoizedList>
						<Total data={data} priceInfo={priceInfo} dict={dict} specification={specification} />
					</div>
				</div>
				{propertyList?.length > 0 && (
					<div>
						<Divider plain>规格属性</Divider>
						<Descriptions>
							{propertyList?.map((i: { id: number; name: string; value: string }) => {
								return (
									<Descriptions.Item key={i.id} label={showStringByLength(i.name, 6)}>
										{showStringByLength(i.value, 12)}
									</Descriptions.Item>
								)
							})}
						</Descriptions>
					</div>
				)}
				{data?.commodityViewSizePackageInfo && (
					<div>
						<Divider plain>规格属性</Divider>
						<Descriptions>
							<Descriptions.Item label="毛重">
								{displayValue(data?.commodityViewSizePackageInfo?.grossWeight)}
							</Descriptions.Item>
							<Descriptions.Item label="包装箱体积">
								{displayValue(data?.commodityViewSizePackageInfo?.packageVolume)}
							</Descriptions.Item>
							<Descriptions.Item label="包装箱尺寸(宽*深*高)">
								{data?.commodityViewSizePackageInfo?.packageWidth
									? `${data?.commodityViewSizePackageInfo?.packageWidth} * ${data?.commodityViewSizePackageInfo?.packageDepth} * ${data?.commodityViewSizePackageInfo.packageHeight}`
									: '--'}
							</Descriptions.Item>
						</Descriptions>
					</div>
				)}
				{data?.detailPagePictureList?.length > 0 && (
					<>
						<Divider plain>商品详情</Divider>
						{data?.detailPagePictureList?.map((i: string) => (
							<img key={i} src={i} style={{ width: '100%' }}></img>
						))}
					</>
				)}
			</div>
			<Modal
				closable
				width={1000}
				title="选择价格类型"
				open={visible}
				onCancel={() => setVisible.off()}
				footer={[null]}
			>
				<MemoizedList isFold={false}></MemoizedList>
			</Modal>
		</>
	)
}
