import { SetState } from '@shared/deps/ahooks'
import { TConsultOpen, TFinancePriceOpen, TProduct, TOrderState } from '../../interface'
import { ICategoryListItem, IConsultFobListItem } from '@/interface/consult-order'
// import { ColumnsType } from '@shared/deps/antd'
import { ColumnsType } from '@/components/table-config/interface'
import {
	Button,
	Form,
	Input,
	InputNumber,
	InputNumberProps,
	MenuProps,
	message,
	Popconfirm,
	Popover,
	Space,
	Typography
} from '@shared/deps/antd'
import themeConfigToken from '@/const/theme-config-token'
import OverLine from '@/components/overLine'
import modules from '../../index.module.scss'
import { ExclamationCircleOutlined, MinusOutlined, PlusOutlined } from '@ant-design/icons'
import { downloadFileFromUrl, showStringByLength, toPrice } from '@/utils/common'
import { memo, ReactNode, useMemo } from '@shared/deps/react'
import NewInlineUpload from '../new-inline-upload'
import type { WidgetAddonsType } from '@shared/deps/form-render'
import InputNumberCard from './myInputNumber'
import PriceTypeSelect from '../price-type-select'
import { TableType } from '../../../components/my-modal'
import { ORDER_TYPE } from '../../newConfig'
import { Schema } from '@/components/form-render'
import { IResponseData } from '@/interface/api'
import { IProjectOpen } from '@/views/consult/consult-commercial-tools/interface'
// 商品明细表格配置，传入类型控制特殊单号查询的显示隐藏
type TabProps = {
	productLine: number
	handleDel: (delKey: number, productLine: number) => void
	showCustomized: (index: number) => void
	state: TOrderState
	detail: any
	cancelContact: (index: number) => void
	dict: any
	isFromConsult: boolean
	setConsultOpen: SetState<TConsultOpen>
	setCheckState: SetState<{
		open: boolean
		data: Partial<IConsultFobListItem> | undefined
	}>
	addons: WidgetAddonsType
	updateForm: (value: any) => void
	setProjectOpen: SetState<IProjectOpen>
}
export type TChooseProduct = {
	cateOptions: ICategoryListItem[]
	visible: boolean
	api: (data: object) => Promise<IResponseData<any>>
	searchObj?: any
}

// 商品明细表格配置，传入类型控制特殊单号查询的显示隐藏
export const getTabColumns = ({
	productLine,
	handleDel,
	showCustomized,
	state,
	detail,
	cancelContact,
	dict,
	isFromConsult,
	setConsultOpen,
	setCheckState,
	addons,
	updateForm,
	setProjectOpen
}: TabProps) => {
	let isFromContract = state?.placeOrderType == 2 || detail?.contractInfoId // 是否合同下单
	let tabColumns: ColumnsType<TProduct> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 70,
			fixed: 'left',
			render: (text: string, record: TProduct, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'operation',
			required: true,
			fixed: 'left',
			width: state?.orderType == ORDER_TYPE.STANDARD_ORDER ? 250 : 330,
			render: (text: string, record: TProduct, index: number) => {
				return (
					<Space size={16}>
						<Popconfirm title="请确认是否删除?" onConfirm={() => handleDel(index, productLine)}>
							<Typography.Link type="danger">删除</Typography.Link>
						</Popconfirm>
						{((state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER &&
							!isFromConsult &&
							!isFromContract &&
							record?.isCustomize) ||
							([ORDER_TYPE.SPECIALIZEDTOOL_ORDER, ORDER_TYPE.AUXILIARYMATERIALS_ORDER].includes(
								state?.orderType
							) &&
								isFromContract) ||
							(state?.orderType == ORDER_TYPE.SECOND_ORDER &&
								record.commodityAttribute == 2 &&
								isFromContract)) && (
							<Typography.Link
								style={{ color: themeConfigToken.colorPrimary }}
								onClick={() => {
									let { opptyInfo } = addons.getValues()
									if (!opptyInfo) return message.error('请先选择关联商机')
									setConsultOpen({
										open: true,
										model: record.commodityModel,
										productLine: record?.productLine,
										index,
										opptyProjectId: opptyInfo?.projectId
									})
								}}
							>
								选择咨询单
							</Typography.Link>
						)}
						{/* 如果是咨询单过来，隐藏定制按钮 */}
						{record?.isCustomize && !isFromConsult ? (
							<Typography.Link
								style={{ color: themeConfigToken.colorPrimary }}
								onClick={() => showCustomized(index)}
							>
								定制要求
							</Typography.Link>
						) : (
							''
						)}
					</Space>
				)
			}
		},
		{
			title: '商品型号',
			dataIndex: 'commodityModel',
			width: 250,
			ellipsis: { showTitle: true }
		},
		{
			title: '商品编码',
			width: 140,
			dataIndex: 'commodityCode'
			// render: (text, record, index) => {
			// 	return (
			// 		<Form.Item
			// 			name={[index, 'commodityCode']}
			// 			rules={[
			// 				{
			// 					validator: async (rule, value, callback) => {
			// 						if (!value && record.isDeliveryOnOrder) {
			// 							throw new Error('没有商品编码，不能发货')
			// 						}
			// 					}
			// 				}
			// 			]}
			// 		>
			// 			{text ? text : '--'}
			// 		</Form.Item>
			// 	)
			// }
		},
		{
			title: '采购编码',
			width: 140,
			dataIndex: 'purchaseCode',
			render: text => (text ? text : '--')
		},
		{
			title: '单位',
			width: 140,
			dataIndex: 'unit',
			render: text => (text ? text : '--')
		},
		{
			title: '规格',
			width: 140,
			dataIndex: 'displayName',
			render: (displayName, record, index) => {
				let txt =
					record.commoditySpecifications &&
					JSON.parse(record.commoditySpecifications)
						?.map((v: { name: string; value: string }) => {
							return v.name + '：' + v.value
						})
						?.join('；')
				const DisplayNameShow = ({ value }: any) => {
					return (
						<div style={{ width: '100%' }}>
							{value ? (
								<Popover
									content={
										<div className={modules.displayName}>
											<div>{value}</div>
											<span>{txt}</span>
										</div>
									}
									placement="topLeft"
								>
									<div
										style={{
											overflow: 'hidden',
											textOverflow: 'ellipsis', //溢出用省略号显示
											whiteSpace: 'nowrap'
										}}
									>
										{value}
									</div>
								</Popover>
							) : (
								'--'
							)}
						</div>
					)
				}
				return (
					<Form.Item name={[index, 'displayName']}>
						<DisplayNameShow></DisplayNameShow>
					</Form.Item>
				)
			}
		},
		{
			title: '生产用编码',
			width: 140,
			dataIndex: 'productionCode',
			ellipsis: { showTitle: true },
			render: text =>
				text ? (
					<Popover content={text} placement="topLeft">
						{text}
					</Popover>
				) : (
					'--'
				)
		},
		...(state?.orderType == ORDER_TYPE.STANDARD_ORDER || state?.orderType == ORDER_TYPE.MONTH_PLAN_ORDER
			? []
			: [
					{
						title: '是否标品',
						width: 90,
						dataIndex: 'commodityAttribute',
						render: (value: number) => (
							<span
								style={{
									color: value == 1 ? themeConfigToken.colorPrimary : '#F1761C',
									fontWeight: 'bold'
								}}
							>
								{value && dict?.commodity_attribute ? dict?.commodity_attribute[value] : '--'}
							</span>
						)
					},
					{
						title: '是否定制',
						width: 90,
						dataIndex: 'isCustomize',
						render: (value: any) => (value ? '是' : '否')
					}
			  ]),
		...(state?.placeOrderType == 2 || state?.orderType == ORDER_TYPE.MONTH_PLAN_ORDER
			? [
					{
						title: '可下单数量',
						dataIndex: 'orderQty',
						required: true,
						width: 120,
						render: (text: number, record: any, index: number) => {
							const OrderQtyShow = ({ value }: any) => {
								return <>{value || value == 0 ? value : 0}</>
							}
							return (
								<Form.Item name={[index, 'orderQty']}>
									<OrderQtyShow></OrderQtyShow>
								</Form.Item>
							)
						}
					}
			  ]
			: []),
		...(state?.orderType == ORDER_TYPE.MONTH_PLAN_ORDER //月计划
			? [
					{
						title: (
							<>
								<span style={{ color: '#FF5F67' }}> * </span>
								选择数量
							</>
						),
						required: true,
						width: 160,
						dataIndex: 'commodityTotalQty',
						render: (text: string, record: any, index: number) => (
							<Form.Item
								name={[index, 'commodityTotalQty']}
								initialValue={text}
								rules={[
									{
										required: true,
										validator: async (rule, value) => {
											let goodsList = addons?.getValueByPath('goodsList')
											if (goodsList[index]?.orderQty && value > goodsList[index]?.orderQty) {
												throw new Error('不能超过可下单数量')
											}
										}
									},
									{
										validator: async (rule, value) => {
											if (value && /[^0-9]/.test(value)) {
												throw new Error('请输入数字')
											} else if (value && +value == 0) {
												throw new Error('最低数量不能小于1')
											}
										}
									},
									{ required: true, message: '请填写数量' }
								]}
							>
								<Input style={{ width: '80px' }}></Input>
							</Form.Item>
						)
					}
			  ]
			: [
					{
						title: (
							<>
								<span style={{ color: '#FF5F67' }}> * </span>
								选择数量
							</>
						),
						width: 194,
						required: true,
						dataIndex: 'commodityTotalQty',
						render: (text: any, record: TProduct, index: number) => {
							return (
								<Form.Item
									name={[index, 'commodityTotalQty']}
									rules={[
										{ required: true, message: '选择数量' },
										{
											validator: async (_, value) => {
												let goodsList = addons?.getValueByPath('goodsList')
												if (
													(goodsList?.[index]?.orderQty &&
														value > goodsList?.[index]?.orderQty &&
														state?.placeOrderType == 2) ||
													(goodsList?.[index]?.availableQuantity &&
														value > goodsList?.[index]?.availableQuantity)
												) {
													throw new Error(
														state?.placeOrderType == 2
															? '不能超过可下单数量'
															: `${
																	goodsList?.[index]?.commodityPriceType == 4
																		? '不能超过返利价格表可用数量'
																		: '不能超过价格表可用数量'
															  }`
													)
												}
											}
										}
									]}
								>
									{(detail?.actualPaymentAmount == 0 &&
										state?.isEdit &&
										!detail?.contractInfoId &&
										state?.orderSource !== 2) ||
									(!state?.isEdit && state?.orderSource !== 2 && !record.quotationBomId) ? (
										<InputNumberCard controls={false} min={1} max={99999} />
									) : (
										<>{record.commodityTotalQty}</>
									)}
								</Form.Item>
							)
						}
					}
			  ]),
		{
			title: '机外余压值',
			required: true,
			width: 200,
			dataIndex: 'externalResidualPressure'
		},
		{
			title: '价格(元)',
			width: 160,
			dataIndex: 'commodityPrice',
			required: true,
			align: 'right'
		},
		{
			title: '价格类型',
			width: 180,
			required: true,
			dataIndex: 'commodityPriceType',
			render: (value, record, index) => {
				// const { commodityPrice, priceApplicationNature } = props?.value ?? {}
				// const { goodsList } = addons.getValues()
				return (
					<PriceTypeSelect
						record={record}
						dict={dict}
						state={state}
						detail={detail}
						index={index}
						addons={addons}
						onChange={updateForm}
					></PriceTypeSelect>
				)
			}
		},
		{
			title: '小计金额(元)',
			align: 'right',
			width: 135,
			render: (_, record: TProduct, index) => {
				const MoneyShow = (props: any) => {
					let { commodityPrice, commodityTotalQty } = props.value ?? {}
					return (
						<span>
							{(!commodityPrice && commodityPrice !== '') ||
							(!record.canPay && state?.placeOrderType != 2 && !state?.isEdit && state?.orderType != 4) ||
							(!record.canPay && state?.isEdit && !detail?.contractInfoId && state?.orderType != 4)
								? '暂无'
								: commodityPrice
								? '￥' + toPrice(commodityPrice * commodityTotalQty)
								: '￥--.--'}
						</span>
					)
				}
				return (
					<Form.Item name={[index]}>
						<MoneyShow></MoneyShow>
						{/* <Input disabled></Input> */}
						{/* {text??'--'} */}
					</Form.Item>
				)
			}
		},
		{
			title: '供货期(天)',
			width: 100,
			align: 'right',
			dataIndex: 'deliveryPeriod',
			render: (text, record, index) => {
				return text ?? '--'
			}
		},
		// ...state?.orderType === ORDER_TYPE.DEPOSIT_ORDER ? [
		// 	{
		// 		title: '库存-合肥',
		// 		width: 100,
		// 		dataIndex: 'notes'
		// 	},
		// 	{
		// 		title: '库存-珠海',
		// 		width: 100,
		// 		dataIndex: 'notes'
		// 	},
		// 	{
		// 		title: '库存-长沙',
		// 		width: 100,
		// 		dataIndex: 'notes'
		// 	}
		// ] : [],
		{
			title: '备注',
			width: 140,
			align: 'right',
			dataIndex: 'notes'
		},
		...([1, 3].includes(state?.orderType) || productLine != 1
			? []
			: [
					{
						title: (
							<>
								<span style={{ color: '#FF5F67' }}> * </span>
								特殊咨询单号
							</>
						),
						required: true,
						width: 160,
						dataIndex: 'specialInquiryNumber',
						render: (text: any, record: TProduct, index: number) => {
							console.log(state)

							const SpecialInquiryNumberShow = ({ value }: any) => {
								return (
									<span>
										{value ? (
											<span
												style={{ color: themeConfigToken.colorPrimary, cursor: 'pointer' }}
												onClick={() => {
													if ([5, 6].includes(state?.orderType)) {
														setProjectOpen({
															open: true,
															id: record?.consultOrderDeliveryId!,
															type: 'see'
														})
														return
													}
													setCheckState({
														open: true,
														data: {
															id: record?.consultOrderDeliveryId!,
															consultType: record?.consultType
														}
													})
												}}
											>
												{value}
											</span>
										) : (
											'--'
										)}
									</span>
								)
							}
							return (state?.orderType == ORDER_TYPE.SECOND_ORDER &&
								isFromContract &&
								record?.commodityAttribute == 1) ||
								(state?.orderType == ORDER_TYPE.SECOND_ORDER && !isFromConsult && !isFromContract) ||
								// (state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER &&
								// 	!isFromConsult && !isFromContract&&
								// 	record?.customizedItemList?.length == 1) ||
								(state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER &&
									isFromContract &&
									!isFromConsult &&
									record?.businessClassification != 5) ? (
								'--'
							) : (
								<Form.Item
									name={[index, 'specialInquiryNumber']}
									rules={[
										{
											required:
												(state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER && isFromConsult) ||
												// (state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER &&
												// 	record?.isCustomize) ||
												(state?.orderType == ORDER_TYPE.SECOND_ORDER &&
													(isFromContract || isFromConsult)),
											message: '请选择咨询单'
										}
									]}
									initialValue={text}
								>
									<SpecialInquiryNumberShow></SpecialInquiryNumberShow>
								</Form.Item>
							)
						}
					},
					{
						title: '选型单号',
						width: 170,
						dataIndex: 'selectionNum',
						render: (text: any, record: TProduct, index: number) =>
							text ? <span style={{ color: themeConfigToken.colorPrimary }}>{text}</span> : '--'
					},
					{
						title: (
							<div>
								<span style={{ color: '#FF5F67' }}> * </span>
								选型报告/参数表文件
							</div>
						),
						required: true,
						width: 400,
						render: (text: any, record: TProduct, index: number) => {
							return (state?.orderType == ORDER_TYPE.SECOND_ORDER &&
								isFromContract &&
								record?.commodityAttribute == 1) ||
								(state?.orderType == ORDER_TYPE.SECOND_ORDER && !isFromConsult && !isFromContract) ||
								// (state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER && !isFromConsult && record?.customizedItemList?.length == 1) ||
								(state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER &&
									isFromContract &&
									record?.businessClassification != 5 &&
									!record?.quotationBomId) ? (
								'--'
							) : (
								<Form.Item
									name={[index, 'selectionReport']}
									rules={[
										{
											required:
												(state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER && isFromConsult) ||
												(state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER &&
													!record?.displayName &&
													!record?.isCustomize &&
													record?.businessClassification !== 5) ||
												(state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER &&
													record?.isCustomize &&
													record?.businessClassification !== 5) ||
												(state?.orderType == ORDER_TYPE.SECOND_ORDER &&
													(isFromContract || isFromConsult)),
											message: '请选择选型报告/参数表文件'
										},
										{
											validator: async (rule, value, callback) => {
												if (value?.length > 3) {
													throw new Error('文件最多上传3个')
												}
											}
										}
									]}
									initialValue={record?.selectionReport}
								>
									{/* <Input></Input> */}
									<NewInlineUpload
										mode
										// islook
										max={3}
										maxFileSize={100}
										accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip,.ahus,.cdr"
										onClick={e => {
											downloadFileFromUrl(e.ossUrl || e.src, e.name)
										}}
									></NewInlineUpload>
								</Form.Item>
							)
						}
					},
					{
						title: (
							<>
								<span style={{ color: '#FF5F67' }}> * </span>
								图纸
							</>
						),
						required: true,
						width: 380,
						render: (text: any, record: TProduct, index: number) => {
							return (state?.orderType == ORDER_TYPE.SECOND_ORDER &&
								isFromContract &&
								record?.commodityAttribute == 1) ||
								(state?.orderType == ORDER_TYPE.SECOND_ORDER && !isFromConsult && !isFromContract) ||
								// (state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER && !isFromConsult && record?.customizedItemList?.length == 1) ||
								(state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER &&
									isFromContract &&
									record?.businessClassification != 5 &&
									!record?.quotationBomId) ? (
								'--'
							) : (
								<Form.Item
									name={[index, 'drawingFile']}
									rules={[
										{
											required: false,
											// (state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER && isFromContract && record?.commodityAttribute == 2) ||
											// (state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER && isFromConsult) ||
											// (state?.orderType == ORDER_TYPE.NONSTANDARD_ORDER && (record?.customizedItemList?.length != 1)) ||
											// (state?.orderType == ORDER_TYPE.SECOND_ORDER && (isFromContract || isFromConsult))
											message: '请选择图纸文件'
										}
									]}
									initialValue={record?.drawingFile}
								>
									<NewInlineUpload
										mode
										// islook
										max={1}
										maxFileSize={100}
										accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip,.ahus,.cdr"
										onClick={e => {
											downloadFileFromUrl(e.ossUrl || e.src, e.name)
										}}
									></NewInlineUpload>
								</Form.Item>
							)
						}
					}
			  ])
	]

	// 修改订单时候，支付金额如果大于0或者是合同订单，就去掉操作
	if (!((detail?.actualPaymentAmount == 0 && state?.isEdit) || detail?.contractInfoId || !state?.isEdit)) {
		tabColumns.splice(1, 1)
	}
	return tabColumns
}

export type TcommodityKeyList = {
	isCustomize?: boolean
	commodityId?: number
	productionCodeId?: number
	opptyInfo?: number
	commodityAttribute?: number
	index: number
	customizedItemList: any[]
}[]
export const batchItem = (
	batchBasePrice: (selectedRowKeys: React.Key[]) => void,
	batchAppointPrice: (selectedRowKeys: React.Key[], isRelation?: boolean) => void,
	batchFinancePrice: (selectedRowKeys: React.Key[], isNotErLei: boolean) => void,
	selectedRowKeys: React.Key[],
	commodityKeyList: TcommodityKeyList,
	state: TOrderState
) => {
	let hidden = commodityKeyList?.findIndex(v => v.isCustomize) > -1 && state?.orderType == 4
	const items: MenuProps['items'] = [
		{
			label: '使用基准价',
			onClick: () => {
				batchBasePrice(selectedRowKeys)
			},
			key: '1'
		},
		{
			label: '使用指定价',
			onClick: () => {
				batchAppointPrice(selectedRowKeys)
			},
			key: '2'
		},
		{
			label: '使用价格申请单',
			onClick: () => {
				batchFinancePrice(selectedRowKeys, true)
			},
			key: '3'
		},
		...(state?.orderType == 4
			? []
			: [
					{
						label: '使用返利价',
						onClick: () => {
							batchAppointPrice(selectedRowKeys, true)
						},
						key: '4'
					}
			  ])
	]
	return hidden ? items?.filter(v => v?.key == '3') : items
}
export const noBasePriceColumns: ColumnsType<TableType> = [
	{
		title: '商品型号',
		dataIndex: 'commodityModel',
		width: 130,
		render: (txt, record) => <OverLine overLine={1}>{txt ?? '--'}</OverLine>
	},
	{
		title: '商品编码',
		dataIndex: 'commodityCode',
		width: 130,
		render: (txt, record) => <OverLine overLine={1}>{txt ?? '--'}</OverLine>
	},
	{
		title: '生产用编码',
		dataIndex: 'productionCode',
		width: 130,
		render: (txt, record) => <OverLine overLine={1}>{txt ?? '--'}</OverLine>
	},
	{
		title: '失败原因',
		dataIndex: 'failReason',
		width: 130,
		render: (txt, record) => <OverLine overLine={1}>{txt ?? '--'}</OverLine>
	}
]
/** 选择商品列表配置 */
export const chooseGoodsColumns: ColumnsType<TableType> = [
	{
		title: '类目',
		dataIndex: 'categoryName',
		width: 130,
		render: (txt, record) => <OverLine overLine={1}>{txt ?? '--'}</OverLine>
	},
	{
		title: '型号',
		dataIndex: 'commodityModel',
		width: 130
	},
	{
		title: '商品编码',
		dataIndex: 'commodityCode',
		width: 130
	}
]
/** 选择商品搜索配置 */
export const chooseGoodsList = (cateOptions: any) => {
	const schema: Schema = {
		categoryIdList: {
			title: '商品类目',
			type: 'array',
			widget: 'cascader',
			cellSpan: 2,
			placeholder: '请选择商品类目',
			props: {
				multiple: true,
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				},
				options: cateOptions,
				style: { width: '100%' },
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 'responsive',
				displayRender: (label: string[]) => label.join('/')
			}
		},
		model: {
			title: '型号',
			type: 'string',
			placeholder: '请输入型号'
		},
		code: {
			title: '商品编码',
			type: 'string',
			placeholder: '请输入商品编码'
		}
	}
	return schema
}
