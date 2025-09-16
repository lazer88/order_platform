import React, { useMemo, useState, useEffect } from '@shared/deps/react'
import { Table, Form, InputNumber, Input, Typography, Button, message, Space } from '@shared/deps/antd'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import NumberControl from '@/components/number-control'
import { useNavigate } from 'react-router-dom'
import OverLine from '@/components/overLine'
import { useBoolean } from '@/hooks'
import ResultModal, { IProps } from '@/components/result-modal'
import { customCheck } from '@/api/detail'
import { addCartBesidesCart, addCartMultiBesidesCart, getCateNum, rebateMultiOrder } from '@/api/shopping-cart'
import { showStringByLength, toPrice } from '@/utils/common'
import CustomerAdd, { Iprops } from '@/components/card-customer-add'
import NoSrc from '@/assets/images/no-src.svg'
import type { TableRowSelection } from '@shared/deps/antd'
import modules from './list-table.module.scss'
import PurchaseBtn, { changeToSaleType } from '../purchase-btn'
import { isNull } from '@shared/deps/lodash'
import SpecSelect, { ISpecSelectChangeValue } from '../spec-select'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { BUSINESS_CLASSIFICATION, IGoodsSpecificationListItem } from '@/interface/purchase-list'
import { PRODUCTION_CODE_STATUS } from './config'
import { FormSpecPriceWrapper } from '../form-item-spec-price-wrapper'
import { LinkPrecise } from '@/router'
import { updateHeaderCartNum } from '@/components/layouts/components/header/config'
import { submitOrder } from '@/api/order'

export interface DataType {
	key?: React.Key
	commodityId: number
	commodityKey: number
    price: string
    priceId?: number
    priceRelationId?: number
    productLineValue?: string
	onSale: boolean
	num: number
	isCustomizable: boolean //是否可定制
	isMonthPlanModel: boolean
	isPriceVisible: boolean
	cartCommodityInfoVO: {
		code: string
		attribute: number // 1标准商品 2非标商品
		deliveryPeriod: number
		mainPicture: string
		model: string
		title: string
		unit: string
		stockDisplay: string
		businessClassification: BUSINESS_CLASSIFICATION
    }
    displayName?: string
	children?: any
	commodityCustomType?: number //2 有定制要求
	applicationDimension?: number
	specificationList?: IGoodsSpecificationListItem[]
}

interface formItem {
	num: number
	total: number
	commodityId: number
    commoditySaleType: number
    commodityPriceId: number
	outletsId: number
}

function to<T, U = Error>(promise: Promise<T>, errorExt?: object): Promise<[U, undefined] | [null, T]> {
	return promise
		.then<[null, T]>((data: T) => [null, data])
		.catch<[U, undefined]>((err: U) => {
			if (errorExt) {
				const parsedError = Object.assign({}, err, errorExt)
				return [parsedError, undefined]
			}
			return [err, undefined]
		})
}

const SearchListTable = ({ list, saleType, type }: { list: DataType[]; saleType?: string; type?:number}) => {
	const { useForm } = Form
    const [form] = useForm()
    const navigate = useNavigate()
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [confirmData, setConfirmData] = useState<Omit<ConfirmProps, 'visible'> | null>(null)
	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'> | null>(null)
	const [totalPrice, setTotalPrice] = useState<number>(0)
	const [showModal, modal] = useBoolean()
	const [item, setItem] = useState<Omit<Iprops, 'onClose' | 'open'>>()
	const [unExpandedRowKeys, setUnExpandedRowKeys] = useState<any>([])
	const [flag, setFlag] = useState<number>(0)
	const onSelectChange = (newSelectedRowKeys: React.Key[]) => {
		setSelectedRowKeys(newSelectedRowKeys)
		setTotal()
	}
	const rowSelection: TableRowSelection<DataType> = {
		selectedRowKeys,
		checkStrictly: false,
		onChange: onSelectChange,
		getCheckboxProps: (record: DataType) => {
			return unExpandedRowKeys.includes(record.commodityKey)
				? { disabled: true }
				: {
						// 已下架，或非定制商品为月计划机型，或定制商品“不可定制”
						disabled:
							(!record.children && !record.onSale) ||
							(saleType == '2'
								? record.commodityCustomType == 2
									? !record.isCustomizable
									: record.isMonthPlanModel
								: record.isMonthPlanModel)
				  }
		}
	}

	useEffect(() => {
		setConfirmData(null)
        setResultData(null)
        console.log(list)
	}, [list])

	const chosenList: formItem[] = useMemo(() => {
		return (Object.values(form.getFieldsValue()) as formItem[])?.filter((i: any) =>
			selectedRowKeys.includes(i.commodityKey)
		)
	}, [selectedRowKeys, totalPrice, flag])
	useMemo(() => {
		return chosenList.map(o => o.total).reduce((prev, cur) => prev + cur, 0)
	}, [selectedRowKeys, totalPrice, flag])
	const handleCustom = async (item: any, type: string) => {
		const [err, res] = await to<{ code: string; data: any }, { msg: string }>(customCheck(item?.commodityId))
		if (err) {
			message.error(err.msg)
			return
		} else {
			if (res?.data) {
				setItem({
					...item,
					commodityCode: item.code,
					commodityModel: item.model,
					type: type
				})
				modal.on()
			} else {
				message.error('此商品已不可定制')
			}
		}
	}
	const addCart = async (item: formItem) => {
		const [err, res] = await to<{ data: any }>(addCartBesidesCart({ ...item, commodityCustomType: 1,commodityPriceType: item.commodityPriceId? 4:1 }))
		if (err) return
		if (res.data.resultFlag) {
			message.success('已成功加入购物车')
			updateHeaderCartNum()
		} else {
			message.error(res.data.failWarning)
		}
    }
    const handleSettleOrder = (list: any[], orderType: number) => {
        submitOrder({
                        commodityList: list,
                        placeOrderType: 1,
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
    const multiOrder = async (items: any[]) => {
        console.log(items)
        const checkList = items.map(o => ({
            "code": o.code,
            "commodityId": o.commodityId,
            "model": o.model,
            "productionCodeId": o.productionCodeId,
            orderQuantity: o.num,
            displayName: o.displayName,
            title: o.title
        }))
        const [err, res]: [err: any, res:any] = await to<{ data: any }>(rebateMultiOrder(checkList))
        if (err) {
            if (err.msg) {
                setConfirmData({
                    title: '操作失败',
                    description: '批量下单',
                    onCancel: () => setConfirmData(null),
                    content: err.msg, warningMsg: '操作失败，请检查！',
                    footer: [<Button type='primary' onClick={() => setConfirmData(null)}>确定</Button>]
                })
            }
        }
            const orderType = items[0].businessClassification == 2? 4: items[0].attribute

        const list = items.map((o: any) => ({
                actualPaymentPrice: o.price || o.specPrice,
                commodityAttribute: o.attribute,
                commodityCode: o.code,
                commodityId: o.commodityId,
                commodityKey: o.commodityKey,
                commodityModel: o.model,
                commodityPrice: o.price ,
                commodityPriceType: 4,
                commodityTotalQty: o.num,
                deliveryPeriod: o.deliveryPeriod === '--' ? null : o.deliveryPeriod,
                isCustomize: o.commodityCustomType == 2,
                specifiedPriceId: o.commodityPriceId,
                priceRelationId: o.priceRelationId,
                productionCodeId: o.productionCodeId,
                productLine: o.productLineValue
        }))
        if (res.data.resultFlag) { 
            
            handleSettleOrder(list, orderType)
        } else {

            setResultData({
				tableColumns: [
					{
						title: '序号',
						dataIndex: 'id',
						render: (_: any, record: any, index: number) => <>{index + 1}</>
					},
					{
						title: '商品标题',
						dataIndex: 'title',
						render: (_: any, record: any, index: number) => <>{showStringByLength(_, 12)}</>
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
						dataIndex: 'displayName'
                    },
                    {
						title: '原因',
						dataIndex: 'reason'
					}
				],
				single: true,
				warnMsg: res.data.failWarning,
				failList: res.data.failCommodityList,
				title: '下单确认',
				footer: [
							<Button key="cancel" onClick={() => setResultData(null)}>
								取消
                        </Button>,
                        ...res.data.failCommodityList.length == list.length ? []:[<Button
								key="back"
								type="primary"
                            onClick={() =>
									handleSettleOrder(
										list.filter(
											(i: any) =>
												!res.data.failCommodityList
													?.map((o: any) => o.commodityId)
													.includes(i.commodityId)
										), orderType
									)
								}
							>
								下单
							</Button>]
					  ]
			})
        }
    }
    
    const addCartMulti = async (items: formItem[]) => {
		const transArr = items.map(item => {
			return {
				...item,
				commodityPriceType: item.commodityPriceId? 4:1
			}
		})
		const [err, res] = await to<{ data: any }>(addCartMultiBesidesCart({ cartCommodityDTOList: transArr }))
		if (err) return
		if (res.data.resultFlag) {
			message.success('已成功加入购物车')
			updateHeaderCartNum()
			setResultData(null)
		} else {
			setResultData({
				tableColumns: [
					{
						title: '序号',
						dataIndex: 'id',
						render: (_: any, record: any, index: number) => <>{index + 1}</>
					},
					{
						title: '商品标题',
						dataIndex: 'title',
						render: (_: any, record: any, index: number) => <>{showStringByLength(_, 12)}</>
					},
					{
						title: '型号',
						dataIndex: 'model'
					},
					{
						title: '商品编码',
						dataIndex: 'code'
					}
				],
				single: true,
				warnMsg: res.data.failWarning,
				failList: res.data.failInfoVOList,
				title: '批量-加购失败',
				description: '加购商品',
				footer: res.data.failWarning.includes('未配置产品线')
					? [
							<Button
								key="back"
								type="primary"
								onClick={() =>
									addCartMulti(
										items.filter(
											(i: any) =>
												!res.data.failInfoVOList
													?.map((o: any) => o.commodityId)
													.includes(i.commodityId)
										)
									)
								}
							>
								加购
							</Button>
					  ]
					: [
							<Button key="back" type="primary" onClick={() => setResultData(null)}>
								确定
							</Button>
					  ]
			})
		}
	}
	const setTotal = () => {
		console.log('setTotal', chosenList)
		setTotalPrice(chosenList.map(o => o.total).reduce((prev, cur) => prev + cur, 0))
	}

	const handleChangeSpec = useMemoizedFn((value: ISpecSelectChangeValue, item: DataType) => {
		const num = form.getFieldValue([item.commodityKey, 'num'])
		form.setFieldsValue({
            [item.commodityKey]: {
                displayName: value.displayName,
                specPrice: value.price,
                commodityPriceId: value.priceId,
				productionCodeId: value.productionCodeId,
				total: num * Number(value.price)
			}
		})
	})

	const renderSpecList = useMemoizedFn((item?: DataType) => {
		// 指定生产用编码
		if (item?.applicationDimension === PRODUCTION_CODE_STATUS.APPOINT && item?.specificationList?.length) {
			return (
				<div className={modules['list-table-spec']}>
					规格：
					<SpecSelect
						disabled={!item.onSale}
						onChange={v => handleChangeSpec(v, item)}
						className={modules['list-table-spec-select']}
						specList={item.specificationList}
					/>
				</div>
			)
		}
	})

	return (
		<div className={modules['list-table']}>
			{selectedRowKeys.length > 0 && (
				<Space style={{ marginBottom: 12 }}>
					<Button type="primary" onClick={() => addCartMulti(chosenList)}>
						批量加购
                    </Button>
                    {/* 返利专区功能 */}
                    {type == 3&& <Button type="primary" onClick={() => multiOrder(chosenList)}>
                        批量下单
                    </Button>}
				</Space>
			)}
			<Form form={form}>
				{list?.length > 0 && (
					<Table
						rowSelection={rowSelection}
						pagination={false}
						columns={[
							{
								title: '序号',
								dataIndex: '',
								width: 90,
								render: (_, record, index) => index + 1,
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 8 : 1
								})
							},
							{
								title: '操作',
								dataIndex: 'brand',
								width: 205,
								render: (text, record) => (
									<>
										<Space size={8}>
											<Form.Item
												noStyle
												shouldUpdate={(prev, next) => {
													return (
														prev[record.commodityKey]?.productionCodeId !==
														next[record.commodityKey]?.productionCodeId
													)
												}}
											>
												{({ getFieldValue }) => {
													const item = getFieldValue([
														record.commodityKey
													])
													return (
														<PurchaseBtn
															data={{
																code: record.cartCommodityInfoVO.code,
																commodityId: record.commodityId,
                                                                model: record.cartCommodityInfoVO.model,
                                                                priceId: item?.commodityPriceId,
                                                                priceType: item?.commodityPriceId? 4: undefined,
																saleType: changeToSaleType(
																	record.cartCommodityInfoVO.businessClassification,
																	record.cartCommodityInfoVO.attribute
																),
																productionCodeId: item?.productionCodeId
															}}
															disabled={record.isMonthPlanModel}
															type="text"
														/>
													)
												}}
											</Form.Item>
											{record.isCustomizable && (
												<Typography.Link
													onClick={() =>
														handleCustom(form.getFieldValue(record.commodityKey), 'create')
													}
												>
													定制
												</Typography.Link>
											)}
											<Typography.Link
												disabled={record.isMonthPlanModel}
												onClick={() => addCart(form.getFieldValue(record.commodityKey))}
											>
												加购
											</Typography.Link>
										</Space>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'commodityId']}
											initialValue={record.commodityId}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
										</Form.Item>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'commodityKey']}
											initialValue={record.commodityKey}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
                                        </Form.Item>
                                        <Form.Item
											noStyle
											name={[record.commodityKey, 'commodityPriceId']}
											initialValue={record.priceId || record.specificationList?.[0].priceId}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
                                        </Form.Item>
                                        <Form.Item
											noStyle
											name={[record.commodityKey, 'businessClassification']}
											initialValue={record.cartCommodityInfoVO.businessClassification}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
                                        </Form.Item>
                                        <Form.Item
											noStyle
											name={[record.commodityKey, 'title']}
											initialValue={record.cartCommodityInfoVO.title}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
                                        </Form.Item>
                                        <Form.Item
											noStyle
											name={[record.commodityKey, 'displayName']}
											initialValue={record.displayName}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
                                        </Form.Item>
                                        <Form.Item
											noStyle
											name={[record.commodityKey, 'priceRelationId']}
											initialValue={record.priceRelationId}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
                                        </Form.Item>
                                        <Form.Item
											noStyle
											name={[record.commodityKey, 'productLineValue']}
											initialValue={record.productLineValue}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
                                        </Form.Item>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'attribute']}
											initialValue={record.cartCommodityInfoVO?.attribute}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
										</Form.Item>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'model']}
											initialValue={record.cartCommodityInfoVO?.model}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
										</Form.Item>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'code']}
											initialValue={record.cartCommodityInfoVO?.code}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
										</Form.Item>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'deliveryPeriod']}
											initialValue={record.cartCommodityInfoVO?.deliveryPeriod}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
										</Form.Item>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'price']}
											initialValue={record.price}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
										</Form.Item>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'isPriceVisible']}
											initialValue={record.isPriceVisible}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'applicationDimension']}
											initialValue={record.applicationDimension}
										/>

										<Form.Item
											noStyle
											name={[record.commodityKey, 'specPrice']}
											initialValue={undefined}
										/>

										<Form.Item
											noStyle
											name={[record.commodityKey, 'productionCodeId']}
											initialValue={undefined}
										/>
									</>
								),
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 0 : 1
								})
							},
							{
								title: '商品',
								dataIndex: 'cartCommodityInfoVO',
								width: 400,
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 0 : 1
								}),
								render: (item, record) => (
									<LinkPrecise
										to={`/detail?id=${record.commodityId}`}
										target={`commodityId-${record.commodityId}`}
										onClick={e => {
											if (!record.onSale) {
												e.preventDefault()
												message.error('商品已下架，无法查看')
											}
										}}
										style={{
											cursor: 'pointer'
										}}
										className={`flex ${!record.onSale ? modules['off-sailed'] : modules['a']}`}
									>
										<div className={!record.onSale ? modules['cover-img'] : ''}>
											{record.isMonthPlanModel ? (
												<div className={modules['month-plan']}>月计划机型</div>
											) : (
												''
											)}
											<img
												style={{ objectFit: 'contain' }}
												width={100}
												height={100}
												src={item?.mainPicture || NoSrc}
											/>
										</div>
										<div style={{ width: '288px', marginLeft: 8 }}>
											<OverLine autoWidth>{item?.title || '暂无标题'}</OverLine>
											<div className="flex" style={{ marginTop: 8 }}>
												<div className={modules[`attribute-tag${item?.attribute}`]}>
													{item?.attribute === 1 ? '标品' : '非标'}
												</div>
												<Typography.Text
													className={modules['model']}
													ellipsis={{ tooltip: item?.model }}
												>
													{item?.model}
												</Typography.Text>
											</div>
											<div
												style={{
													color: '#9d9d9d',
													fontSize: 12,
													marginTop: 8
												}}
											>
												编码：{item?.code || '--'}
											</div>
											{renderSpecList(record)}
										</div>
									</LinkPrecise>
								)
							},
							{
								title: '单位',
								dataIndex: 'brand',
								width: 70,
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 0 : 1
								}),
								render: (item, record) => (
									<div className={`${!record.onSale ? modules['off-sailed'] : ''}`}>
										{record.cartCommodityInfoVO?.unit}
									</div>
								)
							},
							{
								title: '库存',
								dataIndex: 'stockDisplay',
								width: 100,
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 0 : 1
								}),
								render: (item, record) => (
									<div className={`${!record.onSale ? modules['off-sailed'] : ''}`}>
										{record.cartCommodityInfoVO?.stockDisplay}
									</div>
								)
							},
							{
								title: '供货期',
								dataIndex: 'brand',
								width: 115,
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 0 : 1
								}),
								render: (item, record) =>
									record.cartCommodityInfoVO ? (
										<div className={`${!record.onSale ? modules['off-sailed'] : ''}`}>
											{`${record.cartCommodityInfoVO?.deliveryPeriod}天`}
										</div>
									) : (
										''
									)
							},
							{
								title: '价格(元)',
								dataIndex: 'price',
								width: 100,
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 0 : 1
								}),
								align: 'right',
								render: (text, record) => {
									return (
										<Form.Item
											shouldUpdate={(prevValues, curValues) => {
												return (
													prevValues[record.commodityKey]?.productionCodeId !==
													curValues[record.commodityKey]?.productionCodeId
												)
											}}
										>
											{({ getFieldValue }) => {
												const formRecord = getFieldValue([record.commodityKey])
												const { applicationDimension, specPrice } = formRecord ?? {}
												const price =
													applicationDimension === PRODUCTION_CODE_STATUS.APPOINT
														? specPrice
														: record.price
												return record.cartCommodityInfoVO ? (
													<>
														<div
															className={`${
																!record.onSale
																	? modules['off-sailed']
																	: modules['price']
															}`}
														>
															{record.onSale && !isNull(price) && price !== '暂无价格'
																? record.isPriceVisible
																	? '￥' + toPrice(price)
																	: '￥--.--'
																: '--'}
														</div>
														{(!record.onSale || price === '暂无价格' || isNull(price)) && (
															<div
																className="flex-center flex-v-center"
																style={{
																	position: 'absolute',
																	width: 60,
																	height: 20,
																	background: '#ebebed',
																	fontSize: 12,
																	color: 'rgba(0,0,0,0.25)',
																	borderRadius: 2,
																	fontWeight: 400
																}}
															>
																暂无价格
															</div>
														)}
													</>
												) : (
													''
												)
											}}
										</Form.Item>
									)
								}
							},
							{
								title: '数量',
								dataIndex: 'brand',
								width: 130,
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 0 : 1
								}),
								render: (text, record) => {
									return (
										<FormSpecPriceWrapper commodityKey={record.commodityKey}>
											{price => {
												return record.cartCommodityInfoVO ? (
													<Form.Item
														name={[record.commodityKey, 'num']}
														initialValue={record.num}
													>
														<span style={{ visibility: 'hidden', position: 'absolute' }}>
															{' '}
															{record.num}
														</span>
														<NumberControl
															type="list"
															disabled={!record.onSale}
															value={record.num}
															onChange={(num: number) => {
																form.setFieldValue(
																	[record.commodityKey, 'total'],
																	num * Number(price)
																)
																form.setFieldValue(
																	'totalPrice',
																	chosenList
																		.map(o => o.total)
																		.reduce((prev, cur) => prev + cur, 0)
																)
																form.setFieldValue([record.commodityKey, 'num'], num)
																setFlag(flag + 1)
																setTotal()
															}}
														/>
													</Form.Item>
												) : (
													<></>
												)
											}}
										</FormSpecPriceWrapper>
									)
								}
							},
							{
								title: '小计金额',
								dataIndex: 'brand',
								width: 100,
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 0 : 1
								}),
								align: 'right',
								render: (text, record) =>
									record.cartCommodityInfoVO && record.price !== '暂无价格' ? (
										<Form.Item
											noStyle
											shouldUpdate={(prevValues, curValues) =>
												prevValues[record.commodityKey] !== curValues[record.commodityKey]
											}
										>
											{({ getFieldValue }) => {
												const formRecord = getFieldValue([record.commodityKey])
												const { total, applicationDimension, specPrice } = formRecord ?? {}
												const price =
													applicationDimension === PRODUCTION_CODE_STATUS.APPOINT
														? specPrice
														: record.price
												return (
													<>
														<Form.Item
															noStyle
															name={[record.commodityKey, 'total']}
															initialValue={record.num * Number(price)}
														>
															<InputNumber
																style={{
																	visibility: 'hidden',
																	position: 'absolute',
																	left: 0
																}}
															/>
														</Form.Item>

														<div
															className={`${
																!record.onSale
																	? modules['price off-sailed']
																	: modules['price']
															}`}
														>
															{`${
																record.onSale && !isNull(price)
																	? record.isPriceVisible
																		? '￥' + toPrice(total)
																		: '￥--.--'
																	: '--'
															}`}
														</div>
													</>
												)
											}}
										</Form.Item>
									) : (
										<div className={`${!record.onSale ? modules['off-sailed'] : modules['price']}`}>
											--
										</div>
									)
							}
						]}
						dataSource={list}
						rowKey="commodityKey"
						expandable={{
							defaultExpandAllRows: true,
							onExpand: (record, event) => {
								setUnExpandedRowKeys(
									record
										? unExpandedRowKeys.filter((i: any) => i != event.commodityKey)
										: unExpandedRowKeys.concat([event.commodityKey])
								)
							}
						}}
					/>
				)}
				<Form.Item
					noStyle
					name={'totalPrice'}
					initialValue={chosenList.map(o => o.total).reduce((prev, cur) => prev + cur, 0)}
				>
					<InputNumber style={{ visibility: 'hidden', position: 'absolute' }} />
				</Form.Item>
			</Form>
			{showModal && item && <CustomerAdd open={showModal} onClose={() => modal.off()} {...item} />}
			{!!confirmData && <CompConfirmModal visible={!!confirmData} {...confirmData} />}
			{!!resultData && <ResultModal visible={!!resultData} {...resultData} onOk={() => setResultData(null)} />}
		</div>
	)
}

export default SearchListTable
