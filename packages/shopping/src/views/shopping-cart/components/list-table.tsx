import NumberControl from '@/components/number-control'
import OverLine from '@/components/overLine'
import { getDictDetails, toPrice } from '@/utils/common'
import { Table, Form, InputNumber, Input, Typography, Button, message, Space } from '@shared/deps/antd'
import React, { useMemo, useState, useImperativeHandle, RefObject, useEffect } from '@shared/deps/react'
import type { TableRowSelection } from '@shared/deps/antd'
import { changeNum, deleteItemFromCart, updateShoppingCarCommoditySpec } from '@/api/shopping-cart'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import ResultModal, { IProps } from '@/components/result-modal'
import modules from './list-table.module.scss'
import Icon from '@ant-design/icons'
import { useBoolean } from '@/hooks'
import CustomerAdd, { Iprops } from '@/components/card-customer-add'
import NoSrc from '@/assets/images/no-src.svg'
import { customCheck } from '@/api/detail'
import PriceRender from './price-render'
import { ObjectStructure } from '@/utils/dict.handler'
import { isNull, pick } from '@shared/deps/lodash'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { COMMODITY_SPEC_DISPLAY_TYPE } from '@/views/purchase-list/config'
import { IGoodsSpecificationListItem } from '@/interface/purchase-list'
import SpecSelect, { ISpecSelectChangeValue } from '@/views/home/components/spec-select'
import { LinkPrecise } from '@/router'

export interface DataType {
	key?: React.Key
	price: string
	num: number
	total?: number
	children?: any
	cartCommodityInfoVO: {
		code: string
		attribute: number // 1标准商品 2非标商品
		deliveryPeriod: number
		id: number
		mainPicture: string
		model: string
		title: string
		unit: string
		stockDisplay: string
	}
	commodityId: number
	commodityKey: string
	isCustomizable: boolean //是否可定制
	isMonthPlanModel: boolean
	isPriceVisible: boolean
	commodityCustomType?: number //2 有定制要求
	onSale: boolean
	operateTime?: number
	outletsId?: number
	productLine?: number
	isUserCustom: boolean // 是否用户自定义定制
	priceName: string // 价格表名称
	priceId: number // 价格表ID
	priceType: number
	hasStandardPrice: boolean // 是否有基准价
	hasSpecifiedPrice: boolean // 是否有指定价
	hasRebatePrice: boolean // 是否有返点价
	priceRelationId: number // 返利价明细id
	productionCode?: string
	productionCodeId?: number
	displayName?: string
	commoditySpecificationDisplayType?: COMMODITY_SPEC_DISPLAY_TYPE
	propertyList?: any
}

interface formItem {
	num: number
	total: number
	commodityId: number
	commoditySaleType: number
	outletsId: number
}
const IconDelete = () => (
	<svg width="14" height="14" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path
			fillRule="evenodd"
			clipRule="evenodd"
			d="M8.5 2.25V1.25L3.5 1.25V2.25L1.25 2.25V3.25H2.125L2.125 10C2.125 10.4142 2.46079 10.75 2.875 10.75L9.125 10.75C9.53921 10.75 9.875 10.4142 9.875 10V3.25L10.75 3.25V2.25L8.5 2.25ZM3.125 9.75L3.125 3.25L8.875 3.25V9.75L3.125 9.75ZM4.5 4.5V8.25H5.5V4.5H4.5ZM6.5 4.5V8.25H7.5V4.5H6.5Z"
			fill="#ff4d4f"
		/>
	</svg>
)
export const IconSettle = () => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
		<g clipPath="url(#clip0_83_167900)">
			<path
				d="M7.99998 14.6667C11.6819 14.6667 14.6666 11.6819 14.6666 8.00001C14.6666 4.31811 11.6819 1.33334 7.99998 1.33334C4.31808 1.33334 1.33331 4.31811 1.33331 8.00001C1.33331 11.6819 4.31808 14.6667 7.99998 14.6667Z"
				stroke="white"
				strokeLinejoin="round"
			/>
			<path d="M6 7.33334H10" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M6 9.33334H10" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M8.00275 7.33334V11.3333" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M10 5L8 7L6 5" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
		</g>
		<defs>
			<clipPath id="clip0_83_167900">
				<rect width="16" height="16" fill="white" />
			</clipPath>
		</defs>
	</svg>
)

const dict = await getDictDetails('commodity_product_line_value, commodity_price_type', false, ObjectStructure)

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

export default ({
	list,
	refs,
	handleSubmit,
	onRefresh,
	submitLoading,
	saleType,
	specifiedPricesList
}: {
	list: DataType[]
	refs?: RefObject<any>
	handleSubmit: () => void
	onRefresh?: Function
	submitLoading?: boolean
	saleType?: string
	specifiedPricesList: { commodityId: number; productionCodeId?: number }[]
}) => {
	const { useForm } = Form
	const [form] = useForm()
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [confirmData, setConfirmData] = useState<Omit<ConfirmProps, 'visible'> | null>(null)
	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'> | null>(null)
	const [totalPrice, setTotalPrice] = useState<number>(0)
	const [showModal, modal] = useBoolean()
	const [item, setItem] = useState<Omit<Iprops, 'onClose' | 'open'>>()
	const [expandedRowKeys, setExpandedRowKeys] = useState<any[]>([])
	const [unExpandedRowKeys, setUnExpandedRowKeys] = useState<any>([])
	const [flag, setFlag] = useState<number>(0)
	const onSelectChange = (newSelectedRowKeys: React.Key[]) => {
		setSelectedRowKeys(newSelectedRowKeys)
		setTotal()
	}
	// 多个价格map
	const [specifiedMap, setSpecifiedMap] = useState<Record<string, boolean>>({})

	useEffect(() => {
		// 切换tab时重置选择框
		setSelectedRowKeys([])
		setUnExpandedRowKeys([])
	}, [saleType])

	useEffect(() => {
		const map: Record<string, boolean> = {}
		specifiedPricesList.map(i => {
			map[`${i.commodityId}-${i.productionCodeId}`] = true
		})
		setSpecifiedMap(map)
	}, [specifiedPricesList])

	const flatListData = useMemo(() => {
		const arr: any = []
		const map: Record<string, any> = {}
		list?.forEach(i => {
			const newData = { ...i }
			arr.push(newData)
			if (i.children) {
				if (!unExpandedRowKeys.includes(i.commodityKey)) {
					i.children?.forEach((v: any) => {
						map[v.commodityKey] = v
						arr.push(v)
					})
				} else {
					// 让表格可以折叠
					newData.children = []
					i.children?.forEach((v: any) => {
						map[v.commodityKey] = v
					})
				}
			}
		})
		return {
			list: arr,
			map
		}
	}, [list, unExpandedRowKeys])

	useEffect(() => {
		// 需要改变form的值，否则会用原来的值
		form.resetFields()
	}, [list])

	const rowSelection: TableRowSelection<DataType> = {
		selectedRowKeys,
		checkStrictly: false,
		onChange: onSelectChange,
		getCheckboxProps: (record: DataType) => {
			const price = form.getFieldValue([record.commodityKey, 'price'])
			const priceType = form.getFieldValue([record.commodityKey, 'priceType'])
			// 有多个价格，但是不能用
			if (
				record.commodityCustomType !== 2 &&
				record.onSale &&
				(record.hasStandardPrice || record.hasSpecifiedPrice || record.hasRebatePrice) &&
				(specifiedMap[`${record.commodityId}-${record.productionCodeId}`] || !priceType) &&
				!priceType
			) {
				return {
					disabled: true
				}
			}
			if (
				record.commoditySpecificationDisplayType === COMMODITY_SPEC_DISPLAY_TYPE.SPEC_NOT_EXIST ||
				record.commoditySpecificationDisplayType === COMMODITY_SPEC_DISPLAY_TYPE.SPEC_NOT_SELECTED
			) {
				return {
					disabled: true
				}
			}
			return unExpandedRowKeys.includes(record.commodityKey)
				? { disabled: true }
				: {
						// 已下架，或非定制商品为月计划机型，或定制商品“不可定制”
						disabled:
							(!record.children && !record.onSale) ||
							(saleType === '2'
								? record.commodityCustomType === 2
									? !record.isCustomizable
									: record.isMonthPlanModel
								: record.isMonthPlanModel) ||
							(price === null && price !== '暂无价格')
				  }
		}
	}

	useEffect(() => {
		setConfirmData(null)
		setResultData(null)
		if (list) {
			const ids: any[] = []
			list.forEach((item: DataType) => {
				item.children?.forEach((i: DataType) => {
					form.setFieldValue([i.commodityKey, 'onSale'], i.onSale)
					form.setFieldValue([i.commodityKey, 'price'], i.price)
				})
				ids.push(item.commodityKey)
			})
			setExpandedRowKeys(ids)
			setUnExpandedRowKeys([])
		}
	}, [list])

	const chosenList: formItem[] = useMemo(() => {
		const formData = Object.values(form.getFieldsValue()).filter(i => typeof i === 'object')

		const formDataMap: Record<string, any> = {}
		formData?.forEach((i: any) => {
			formDataMap[`${i.commodityKey}`] = i
		})
		const list: any = []
		selectedRowKeys.forEach(i => {
			if (formDataMap[i]) {
				list.push(formDataMap[i])
			} else if (flatListData.map[i]) {
				const data = flatListData.map[i]
				const newData: any = {
					...pick(data, [
						'commodityCustomType',
						'commodityId',
						'commodityKey',
						'hasStandardPrice',
						'isPriceVisible',
						'isUserCustom',
						'num',
						'onSale',
						'price',
						'priceType',
						'productLine',
						'specifiedPriceId',
						'displayName',
						'productionCodeId',
						'productionCode',
						'propertyList'
					]),
					...pick(data.cartCommodityInfoVO, ['code', 'model', 'attribute', 'deliveryPeriod', 'title']),
					specifiedPriceId: data.priceId
				}
				if (data.price !== '暂无价格' && data.price !== '--') {
					newData.total = Number(data.price) * data.num
				}
				list.push(newData)
			}
		})
		return list
	}, [selectedRowKeys, totalPrice, flag, flatListData.map])

	const chosenGoodsNum: number = useMemo(() => {
		return chosenList?.map((o: formItem) => o.num).reduce((prev: number, cur: number) => prev + cur, 0)
	}, [selectedRowKeys, totalPrice, flag])

	const calcTotalPrice: number = useMemo(() => {
		return chosenList.map((o: formItem) => o.total).reduce((prev: number, cur: number) => prev + cur, 0)
	}, [selectedRowKeys, totalPrice, flag])

	const handleTotalPrice = (): JSX.Element => {
		const formArr = Object.values(form.getFieldsValue()).filter((i: any) =>
			selectedRowKeys.includes(i.commodityKey)
		)
		const conditionOne = formArr.findIndex(
			// 无基准价或定制商品
			(i: any) =>
				i.price === '暂无价格' ||
				isNull(i.price) ||
				(!i.hasStandardPrice && !i.hasSpecifiedPrice && !i.hasRebatePrice) ||
				i.commodityCustomType === 2
		)
		const conditionTwo = formArr.findIndex((i: any) => {
			return i.price === '--.--' || !i.isPriceVisible
		})
		console.log('conditionOne', conditionOne, formArr)
		const conditionThree = formArr.findIndex((i: any) => !i.onSale && i.price === '--')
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
	}

	const confirmDel = (items: formItem[], type: string) => {
		setConfirmData({
			title: type !== 'single' ? '批量删除确认' : '删除确认',
			description: type !== 'single' ? '批量删除商品' : '删除商品',
			num: type !== 'single' ? items.length : 0,
			onCancel: () => setConfirmData(null),
			content: (
				<>
					删除后，数据不可恢复。 <br />
				</>
			),
			warningMsg: '请确认，是否继续删除？',
			footer: [
				{
					key: 'back',
					type: 'primary',
					ghost: true,
					onClick: () => setConfirmData(null),
					btnText: '取消'
				},
				{
					key: 'submit',
					danger: true,
					ghost: true,
					showLoading: true,
					onClick: () => deleteFromCart(items, type !== 'single'),
					btnText: type !== 'single' ? '批量删除' : '删除'
				}
			]
		})
	}
	const deleteFromCart = async (items: formItem[], isMulti: boolean) => {
		form.setFieldValue(items[0].commodityId, null)
		const [err, res] = await to<{ code: string }>(deleteItemFromCart({ cartCommodityDTOList: items }))
		if (err) return
		if (res) {
			message.success('商品删除成功')
			setConfirmData(null)
			onRefresh?.()
			if (isMulti) {
				setSelectedRowKeys([])
			} else {
				if (selectedRowKeys.includes('' + items[0].commodityId)) {
					const filterSelectRowKeys = selectedRowKeys.filter(i => Number(i) !== Number(items[0].commodityId))
					setSelectedRowKeys(filterSelectRowKeys)
				}
			}
		}
	}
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
					type: type,
					isShoppingCart: true
				})
				modal.on()
			} else {
				message.error('此商品已不可定制')
			}
		}
	}

	const setTotal = () => {
		setTotalPrice(chosenList.map(o => o.total).reduce((prev, cur) => prev + cur, 0))
	}
	useImperativeHandle(refs, () => ({
		totalPrice: totalPrice,
		list: chosenList
	}))

	const handleChangeSpec = useMemoizedFn(async (value: ISpecSelectChangeValue, item?: DataType) => {
		// 提交接口，刷新页面
		await updateShoppingCarCommoditySpec({
			commodityKey: item?.commodityKey,
			productionCodeId: value.productionCodeId
		})
		setSelectedRowKeys([])
		onRefresh?.()
	})

	const renderSpecList = useMemoizedFn((item?: DataType) => {
		if (item?.commoditySpecificationDisplayType !== COMMODITY_SPEC_DISPLAY_TYPE.NOT_SPEC) {
			let specList: IGoodsSpecificationListItem[] = []
			if (item?.productionCode && item?.productionCodeId) {
				specList.push({
                    displayName: item.displayName,
                    priceRelationId: item.priceRelationId,
					productionCodeId: item.productionCodeId,
					productionCode: item.productionCode,
					propertyList: item.propertyList?.map((u: any) => {
						return {
							propertyName: u.name,
							propertyValue: u.value
						}
					})
				})
			}
			return (
				<SpecSelect
					needFirstOnChange={false}
					disabled={!item?.onSale}
					commodityId={item?.commodityId}
					displayType={item?.commoditySpecificationDisplayType}
					size="small"
					onChange={v => handleChangeSpec(v, item)}
					className={modules['list-table-spec-select']}
					specList={specList}
				/>
			)
		} else {
			return '--'
		}
	})

	return (
		<div className={modules['list-table']}>
			{selectedRowKeys.length > 0 && chosenList.length > 0 && (
				<div style={{ marginBottom: 12 }}>
					<Button danger onClick={() => confirmDel(chosenList, 'multi')}>
						<Icon component={IconDelete} />
						批量删除
					</Button>
				</div>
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
								width: 80,
								render: (_, record, index) =>
									record.cartCommodityInfoVO && record.productLine ? (
										index + 1
									) : (
										<b>{dict.commodity_product_line_value[record.productLine || '']}</b>
									),
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 9 : 1
								})
							},
							{
								title: '操作',
								dataIndex: 'brand',
								width: 160,
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 0 : 1
								}),
								render: (text, record) => (
									<>
										<Space>
											{record.commodityCustomType == 2 && (
												<Typography.Link
													onClick={() =>
														handleCustom(form.getFieldValue(record.commodityKey), 'edit')
													}
													disabled={!record.isCustomizable}
												>
													定制要求
												</Typography.Link>
											)}
											<Typography.Link
												type="danger"
												onClick={() => {
													confirmDel([form.getFieldValue(record.commodityKey)], 'single')
												}}
											>
												删除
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
											name={[record.commodityKey, 'attribute']}
											initialValue={record.cartCommodityInfoVO?.attribute}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
										</Form.Item>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'title']}
											initialValue={record.cartCommodityInfoVO?.title}
										>
											<Input style={{ visibility: 'hidden', position: 'absolute' }} />
										</Form.Item>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'commodityCustomType']}
											initialValue={record.commodityCustomType}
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
											name={[record.commodityKey, 'productLine']}
											initialValue={record.productLine}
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
											name={[record.commodityKey, 'hasStandardPrice']}
											initialValue={record.hasStandardPrice}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'hasSpecifiedPrice']}
											initialValue={record.hasSpecifiedPrice}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'hasRebatePrice']}
											initialValue={record.hasRebatePrice}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'priceName']}
											initialValue={record.priceName}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'isUserCustom']}
											initialValue={record.isUserCustom}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'specifiedPriceId']}
											initialValue={record.priceId}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'priceRelationId']}
											initialValue={record.priceRelationId}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'onSale']}
											initialValue={record.onSale}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'priceType']}
											initialValue={record.priceType}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'displayName']}
											initialValue={record.displayName}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'productionCodeId']}
											initialValue={record.productionCodeId}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'productionCode']}
											initialValue={record.productionCode}
										/>
										<Form.Item
											noStyle
											name={[record.commodityKey, 'propertyList']}
											initialValue={record.propertyList}
										/>
									</>
								)
							},
							{
								title: '商品',
								dataIndex: 'cartCommodityInfoVO',
								width: 250,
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
												width={100}
												height={100}
												style={{ objectFit: 'contain' }}
												src={item?.mainPicture || NoSrc}
											/>
											{typeof record.isCustomizable == 'boolean' && (
												<div
													className={
														record.isCustomizable ? modules['band'] : modules['band1']
													}
												>{`${record.isCustomizable ? '' : '不'}可定制`}</div>
											)}
										</div>
										<div style={{ width: '228px', marginLeft: 8 }}>
											<OverLine autoWidth>{item?.title || '暂无标题'}</OverLine>
											<div className="flex" style={{ marginTop: 8 }}>
												<div className={modules[`attribute-tag${item?.attribute}`]}>
													{item?.attribute == 1 ? '标品' : '非标'}
												</div>
												<Typography.Text
													ellipsis={{ tooltip: item?.model }}
													className={modules['model']}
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
											<div className={modules['list-table-spec']}>
												规格：
												{renderSpecList(record)}
											</div>
										</div>
									</LinkPrecise>
								)
							},
							{
								title: '单位',
								dataIndex: 'brand',
								width: 80,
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
								width: 90,
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 0 : 1
								}),
								render: (item, record) =>
									record.cartCommodityInfoVO ? (
										<div className={`${!record.onSale ? modules['off-sailed'] : ''}`}>
											{record.commodityCustomType === 2 && record.isUserCustom
												? '--'
												: `${record.cartCommodityInfoVO?.deliveryPeriod}天`}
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
									const changFlag = () => {
										setFlag(flag + 1)
									}

									return (
										<>
											<PriceRender
												key={record.key}
												record={record}
												dict={dict}
												form={form}
												specifiedPricesList={specifiedPricesList}
												changeFlag={changFlag}
											/>
										</>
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
								render: (text, record) =>
									record.cartCommodityInfoVO ? (
										<Form.Item name={[record.commodityKey, 'num']} initialValue={record.num}>
											<span style={{ visibility: 'hidden', position: 'absolute' }}>
												{' '}
												{record.num}
											</span>
											<NumberControl
												type="list"
												disabled={!record.onSale}
												value={record.num}
												onChange={(num: number) => {
													if (!num) {
														return
													}
													changeNum({
														cartCommodityDTOList: [
															{
																commodityId: record.commodityId,
																commodityKey: record.commodityKey,
																commodityCustomType: record.commodityCustomType,
																num: num
															}
														]
													})
													form.setFieldValue(
														[record.commodityKey, 'total'],
														num * Number(form.getFieldValue([record.commodityKey, 'price']))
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
										''
									)
							},
							{
								title: '小计金额',
								dataIndex: 'brand',
								width: 100,
								align: 'right',
								onCell: _ => ({
									colSpan: !_.cartCommodityInfoVO ? 0 : 1
								}),
								render: (text, record) => {
									const price = form.getFieldValue([record.commodityKey, 'price'])
									return record.cartCommodityInfoVO && price !== '暂无价格' && price !== '--' ? (
										<Form.Item
											noStyle
											shouldUpdate={(prevValues, curValues) =>
												prevValues[record.commodityKey] !== curValues[record.commodityKey]
											}
										>
											{() => {
												const num = form.getFieldValue([record.commodityKey, 'total'])
												const price = form.getFieldValue([record.commodityKey, 'price'])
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
																record.onSale
																	? record.isPriceVisible
																		? '￥' + toPrice(num)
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
							}
						]}
						scroll={{ x: 1300 }}
						dataSource={list}
						rowKey={record => record.commodityKey}
						expandable={{
							expandedRowKeys,
							onExpand: (expanded, record) => {
								if (expanded) {
									setExpandedRowKeys([...expandedRowKeys, record.commodityKey])
								} else {
									setExpandedRowKeys(expandedRowKeys.filter((i: any) => i !== record.commodityKey))
								}
								setUnExpandedRowKeys(
									expanded
										? unExpandedRowKeys.filter((i: any) => i !== record.commodityKey)
										: unExpandedRowKeys.concat([record.commodityKey])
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
			<div
				style={{
					position: 'fixed',
					bottom: 0,
					left: 0,
					right: 0,
					borderTop: '1px solid #ecebf0',
					padding: 16,
					background: '#fff',
					display: 'flex',
					justifyContent: 'flex-end',
					alignItems: 'center',
					zIndex: 1000
				}}
			>
				<div style={{ display: 'flex', alignItems: 'center', color: '#666' }}>
					已选择
					<div style={{ color: '#503FA6' }}>{chosenList?.length}</div>项，共
					<div style={{ color: '#503FA6' }}>{chosenGoodsNum} </div>件
					<div style={{ marginLeft: '64px' }}>总金额：</div>
				</div>
				<span
					style={{
						fontSize: 20,
						color: '#F1761C',
						fontWeight: 600,
						marginRight: 64
					}}
				>
					{handleTotalPrice()}
				</span>
				<Button
					className="flex-center"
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
					loading={submitLoading}
					onClick={() => handleSubmit()}
					disabled={selectedRowKeys.length == 0}
				>
					<Icon component={IconSettle} />
					结算
				</Button>
			</div>
			{showModal && item && <CustomerAdd open={showModal} onClose={() => modal.off()} {...item} />}
			{!!confirmData && <CompConfirmModal visible={!!confirmData} {...confirmData} />}
			{!!resultData && <ResultModal visible={!!resultData} {...resultData} onOk={() => setResultData(null)} />}
		</div>
	)
}
