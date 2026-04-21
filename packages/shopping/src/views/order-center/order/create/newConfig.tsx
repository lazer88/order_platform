import OverLine from '@/components/overLine'
import { FormDatas, FormDatasColumns } from '../detail/components/common'
import { invoiceType, TGetSchema, TProduct, TState } from './interface'
import { Button, Form, Input, InputNumber, Popover, Radio, Select, Space } from '@shared/deps/antd'
import { IFormConfigItem } from '@/views/consult/consult-order/delivery/order-delivery/interface'
import { Schema } from '@/components/form-render/interface'
import themeConfigToken from '@/const/theme-config-token'
import InvoiceModal from './components/invoice-modal'
import { WidgetProps } from '@shared/deps/form-render'
import { getDictDetails, ObjectMapStructure } from '@/utils/dict.handler'
import dayjs from '@shared/deps/dayjs'
import { disabledDate, disabledDate2, disabledTime, getQuarterTime } from './handle'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { useEffect } from '@shared/deps/react'
// import { TProduct } from './config'
import { ColumnsType } from '@shared/deps/antd'
import { TableType } from '../components/my-modal'
import modules from './index.module.scss'
const dict = await getDictDetails(
	`finance_invoice_type,order_warehouse_info,oppty_project_type,oppty_project_status,order_pickup_merchant_type`,
	false,
	ObjectMapStructure
)
/** 1-标准订单 2-非标订单 3-月计划订单 4-二类订单 5-专用工具订单 6-工程辅材订单 **/
export enum ORDER_TYPE {
	STANDARD_ORDER = 1 /** 标准订单 */,
	NONSTANDARD_ORDER = 2,
	MONTH_PLAN_ORDER = 3,
	SECOND_ORDER = 4,
	SPECIALIZEDTOOL_ORDER = 5,
	AUXILIARYMATERIALS_ORDER = 6
}
export const getOrderType = (type: number) => {
	const obj: { [key: number]: string } = {
		1: '标准订单',
		2: '非标订单',
		3: '月计划订单',
		4: '二类订单',
		5: '专用工具订单',
		6: '工程辅材订单'
	}
	return obj[type]
}
export const ORDER_CREATE_FORM_LIST_NAME = 'order'

export const getBaseColumns = (
	{ state }: TState,
	detail: any,
	shoopingType: number,
	saleOutletsOptions: { value: number; label: string }[],
	shoopingTypeChange: any
) => {
	const baseColumns: FormDatasColumns = [
		{
			value: 'create_user',
			label: '创建人：',
			span: 8,
			render: (value: string) => {
				return <OverLine overLine={1}>{value}</OverLine>
			}
		},
		{
			value: 'custom_name',
			label: '客户名称：',
			span: 8,
			render: (value: string) => {
				return <OverLine overLine={1}>{value}</OverLine>
			}
		},
		{
			value: 'supplierName',
			label: '供货方：',
			span: 8,
			render: (value: string) => {
				return <OverLine overLine={1}>{value}</OverLine>
			}
		},
		...(state?.placeOrderType == 2 || detail?.contractInfoId
			? [
					{
						value: 'consigneeName',
						label: '提货方：',
						span: 8,
						render: (value: string) => {
							return <OverLine overLine={1}>{value}</OverLine>
						}
					},
					{
						value: 'contractName',
						label: '关联合同：',
						span: 8,
						render: (value: string) => {
							return <OverLine overLine={1}>{value}</OverLine>
						}
					}
			  ]
			: [
					{
						value: 'supplierName',
						label: <span style={{ position: 'relative' }}>提货商家：</span>,
						span: 16,
						valueStyle: { width: '100%	' },
						render: (value: string) => {
							return (
								<Space.Compact style={{ display: 'flex' }}>
									<Form.Item initialValue={shoopingType} name={['shopping', 'pickupMerchantType']}>
										<Radio.Group
											defaultValue={shoopingType}
											options={dict?.map?.order_pickup_merchant_type ?? []}
											onChange={shoopingTypeChange}
										></Radio.Group>
									</Form.Item>
									{shoopingType == 1 && (
										<Form.Item
											style={{ width: '50%' }}
											name={['shopping', 'pickupMerchantChannelOutletsId']}
										>
											<Select
												placeholder="请输入名称进行搜素"
												filterOption={(input, option) =>
													(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
												}
												showSearch
												allowClear
												options={saleOutletsOptions ?? []}
											></Select>
										</Form.Item>
									)}
									{shoopingType == 2 && (
										<Form.Item style={{ width: '50%' }} name={['shopping', 'pickupMerchantName']}>
											<Input maxLength={255} placeholder="请输入客户名称"></Input>
										</Form.Item>
									)}
								</Space.Compact>
							)
						}
					},
					{
						value: 'supplierName',
						label: '销售公司跟进人：',
						span: 8,
						render: (value: string) => {
							return (
								<Form.Item name={'salesCompanyFollowUp'}>
									<Input placeholder="请输入" maxLength={255}></Input>
								</Form.Item>
							)
						}
					}
			  ])
	]
	return baseColumns
}

export const getSchema = ({
	linkInfo,
	orderType,
	chooseBtnShow,
	isFromConsult,
	FormIndex,
	detail,
	state,
	dict,
	addressList,
	setAddressList,
	addressOptions,
	tableList
}: TGetSchema) => {
	let { isDeliveryOnOrder: haveDelivery, productLine, deliveryConfig, isNeedPayForOrder } = linkInfo
	const schema: Schema = {
		type: 'object',
		column: 3,
		labelWidth: 155,
		displayType: 'row',
		colon: false,
		properties: {
			// 配送信息
			...(haveDelivery
				? {
						title1: {
							widget: 'titleBar',
							span: 24,
							props: {
								label: '配送信息'
							}
						},
						send_type: {
							title: '配送类型',
							widget: 'radio',
							type: 'string',
							span: 24,
							rules: [
								{
									required: true,
									message: '请选择配送类型'
								}
							],
							props: {
								options: deliveryConfig ?? []
							}
						},
						send_way: {
							type: 'string',
							title: '配送方式',
							widget: 'select',
							rules: [
								{
									required: true,
									message: '请选择配送方式'
								}
							],
							placeholder: '请选择',
							disabled: state?.isEdit,
							props: {
								options: state?.isEdit ? deliveryConfig[0]?.deliveryOptions : []
							}
						},
						warehouseCode: {
							title: '指定发货基地',
							widget: 'select',
							type: 'string',
							placeholder: '请选择',
							hidden: `{{ formData.send_type == 3 }}`,
							props: {
								options:
									dict?.map?.order_warehouse_info?.map((val: { label: string; value: string }) => ({
										label: val.label + '--' + val.value,
										value: val.value
									})) ?? []
							}
						},
						directFile: {
							title: '直发函',
							widget: 'inlineUpload',
							rules: [
								{
									required: true,
									message: '请上传直发函'
								}
							],
							type: 'object',
							extra: '文件类型：pdf，图片',
							hidden: `{{ formData.send_type != 2 || ${![
								ORDER_TYPE.STANDARD_ORDER,
								ORDER_TYPE.NONSTANDARD_ORDER,
								ORDER_TYPE.SECOND_ORDER
							].includes(Number(state?.orderType))} || ${!(
								state?.placeOrderType == 2 || detail?.contractInfoId
							)} }}`,
							props: {
								accept: '.pdf,.jpg,.jpeg,.png',
								singleMaxSize: 20,
								singleDocumentMaxSize: 20,
								maxNum: 1
							}
						},
						seatDom: {
							widget: 'seatDom',
							hidden: `{{ formData.send_type != 3 }}`,
							span: 16
						},
						pickupTime: {
							type: 'string',
							title: '自提时间',
							widget: 'datePicker',
							placeholder: '请选择',
							hidden: `{{ formData.send_type != 3 }}`,
							rules: [
								{ required: true, message: '请选择时间' },
								{
									validator: (_: any, value: number) => {
										const dateValue = new Date(value).getTime()
										const curDate = dayjs().valueOf()
										if (value && curDate && dateValue < curDate) {
											throw new Error('自提时间需大于当前时间')
										}
										return true
									}
								}
							],
							default: dayjs(getQuarterTime('time').valueOf() + 5000).format('YYYY-MM-DD HH:mm'),
							props: {
								format: 'YYYY-MM-DD HH:mm',
								showTime: {
									format: 'HH:mm',
									hideDisabledOptions: true,
									defaultValue: getQuarterTime('time')
								},
								disabledTime: disabledTime,
								disabledDate: disabledDate2
							}
						},
						warehouseCode2: {
							title: '提货仓库',
							type: 'string',
							widget: 'select',
							rules: [
								{
									required: true,
									message: '请选择提货仓库'
								}
							],
							placeholder: '请选择',
							hidden: `{{ formData.send_type != 3 }}`,
							props: {
								options:
									dict?.map?.order_warehouse_info?.map((val: { label: string; value: string }) => ({
										label: val.label + '--' + val.value,
										value: val.value
									})) ?? []
							}
						},
						selfPickupFile: {
							title: '自提函文件',
							widget: 'inlineUpload',
							required: true,
							rules: [
								{
									required: true,
									message: '请上传自提函文件'
								}
							],
							type: 'object',
							extra: '文件类型：pdf，图片',
							hidden: `{{ formData.send_type != 3 }}`,
							props: {
								accept: '.pdf,.jpg,.jpeg,.png',
								singleMaxSize: 20,
								singleDocumentMaxSize: 20,
								maxNum: 1
							}
						},
						delivery: {
							widget: 'deliveryDetails',
							type: 'object',
							hidden: `{{ ! formData.send_type }}`,
							dependencies: ['send_type'],
							span: 24,
							props: {
								dict
							}
						}
				  }
				: null),
			// 商机信息
			...(Number(productLine) === 1
				? {
						title3: {
							widget: 'titleBar',
							span: 24,
							props: {
								label: '关联信息'
							}
						},
						opptyInfo: {
							type: 'object',
							title: '关联商机',
							widget: 'selectOppty',
							rules: [
								{
									required:
										orderType == ORDER_TYPE.NONSTANDARD_ORDER ||
										(orderType == ORDER_TYPE.SECOND_ORDER && !isFromConsult)
											? true
											: false,
									message: '请选择关联商机'
								}
							],
							props: {
								dict,
								productLine,
								chooseBtnShow,
								orderType,
								isFromConsult,
								FormIndex,
								setAddressList
							}
						},
						projectCode: {
							title: '项目编号',
							disabled: true,
							type: 'string'
						},
						projectIsBid: {
							title: '是否招标',
							hidden: true,
							type: 'number'
						},
						...(orderType == ORDER_TYPE.SPECIALIZEDTOOL_ORDER ||
						orderType == ORDER_TYPE.AUXILIARYMATERIALS_ORDER
							? {
									contractOrTechnologyFile: {
										title: '合同要求或技术要求',
										required: true,
										widget: 'inlineUpload',
										rules: [
											{
												required: true,
												message: '请上传合同要求或技术要求'
											}
										],
										props: {
											accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip,.ahus,.cdr',
											maxNum: 3,
											multiple: true,
											singleMaxSize: 100,
											upName: '上传',
											singleDocumentMaxSize: 100,
											onClick: (e: any) => {
												console.log(6666, '下载')
											}
										}
									},
									contractNo: {
										title: '合同编号',
										disabled: true,
										type: 'string'
									}
							  }
							: {}),
						...(orderType == ORDER_TYPE.NONSTANDARD_ORDER || orderType == ORDER_TYPE.SECOND_ORDER
							? {
									bidFile: {
										title: '解读函',
										widget: 'inlineUpload',
										hidden: `{{formData.projectIsBid != 1 }}`,
										rules: [
											{
												required: false,
												message: '请上传解读函'
											}
										],
										props: {
											maxNum: 1,
											accept: '.png,.jpg,.pdf,.doc,.docx,.7z,.zip,.rar,.xls,.xlsx.,csv,.ppt',
											remarks: '支持扩展名 png.jpg.pdf.doc.docx22',
											singleMaxSize: 100,
											singleDocumentMaxSize: 100,
											onClick: (e: any) => {
												console.log(6666, '下载')
											}
										}
									},
									nonStandardFile: {
										title: '非标说明函',
										widget: 'inlineUpload',
										hidden: orderType == ORDER_TYPE.SECOND_ORDER && !isFromConsult,
										rules: [
											{
												required: true,
												message: '请上传非标说明函'
											}
										],
										props: {
											accept: '.png,.jpg,.pdf,.doc,.docx,.7z,.zip,.rar,.xls,.xlsx.,csv,.ppt',
											maxNum: 1,
											remarks: '支持扩展名 png.jpg.pdf.doc.docx',
											singleMaxSize: 100,
											singleDocumentMaxSize: 100,
											onClick: (e: any) => {
												console.log(6666, '下载')
											}
										}
									},
									...(orderType == ORDER_TYPE.SECOND_ORDER
										? {
												address: {
													type: 'string',
													required: true,
													title: '项目地址',
													widget: 'select',
													props: {
														options: addressList ?? []
													}
												}
										  }
										: {}),
									testReport: {
										type: 'string',
										title: '出厂检测报告',
										placeholder: '请选择是否需要',
										widget: 'select',
										rules: [
											{
												required: true,
												message: '请选择'
											}
										],
										props: {
											options: [
												{ label: '需要', value: '1' },
												{ label: '不需要', value: '2' }
											]
										}
									},
									reportContentSpecialRequest: {
										title: '报告内容特殊要求',
										required: false,
										widget: 'inlineUpload',
										hidden: '{{formData.testReport!=1}}',
										props: {
											accept: '.png,.jpg,.pdf,.doc,.docx,.7z,.zip,.rar,.xls,.xlsx.,csv,.ppt',
											maxNum: 1,
											singleMaxSize: 100,
											singleDocumentMaxSize: 100,
											onClick: (e: any) => {
												console.log(6666, '下载')
											}
										}
									},
									...(orderType == ORDER_TYPE.SECOND_ORDER
										? {
												arriveAddress: {
													title: '设备运达地点',
													span: 12,
													rules: [
														// { required: true, message: '请选择设备运达地点' },
														{
															required: true,
															validator: (rule, value) => {
																console.log(rule, value)
																if (!value || !value?.code || !value?.detail) {
																	throw new Error('请选择设备运达地点')
																} else if (value?.code?.length !== 4) {
																	throw new Error('地址精确到镇或街道')
																}
																return true
															}
														}
													],
													widget: 'address',
													props: {
														state,
														row: true,
														getCounty: true,
														addressOptions,
														maxLength: 255
													}
												}
										  }
										: {})
							  }
							: {})
				  }
				: null),
			// 定制订单的提示
			tips: {
				widget: 'titleBar',
				span: 24,
				props: {
					label: '商品明细',
					style: { justifyContent: 'space-between' },
					suffix: (e: any) => tipsDom(e, tableList),
					isFromConsult,
					detail,
					state: state
				}
			},
			commodityList: {
				widget: 'commodityList',
				span: 24,
				type: 'array',
				props: {
					isFromConsult,
					FormIndex,
					detail,
					state,
					dict,
					productLine,
					tableList
				}
			},
			summaryShow: {
				widget: 'summaryShow',
				dependencies: ['goodsList[].commodityTotalQty', 'goodsList[].commodityPrice'],
				span: 24,
				props: {
					detail,
					state,
					dict,
					FormIndex,
					productLine,
					linkInfo
				}
			}
		}
	}
	return schema
}

const tipsDom: React.FC<WidgetProps> = (props, list) => {
	console.log(props, list)

	const { addons, isFromConsult, detail, state } = props
	// const goodsList: TProduct[] = addons.getValueByPath('goodsList')
	// console.log('goodsList', goodsList)
	return (
		<div>
			{(list?.findIndex((v: { isCustomize?: any }) => v?.isCustomize) > -1 && !state?.isEdit && !isFromConsult) ||
			(state?.isEdit &&
				detail?.actualPaymentAmount == 0 &&
				!detail?.contractInfoId &&
				list?.findIndex((v: { isCustomize?: any }) => v?.isCustomize) > -1) ? (
				<div style={{ color: '#FF0000' }}>
					<ExclamationCircleOutlined style={{ color: '#FF0000', marginRight: '4px' }} />
					请点击【定制要求】再次查看确认
				</div>
			) : (
				<></>
			)}
		</div>
	)
}

export const failureColumns = (dict: any) => {
	const columns: ColumnsType<TableType> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'key',
			render: (text: string, record: TableType, index: number) => <>{index + 1}</>
		},
		{
			title: '订单类型',
			dataIndex: 'productLine',
			render: value => (dict?.order_product_line ? dict.order_product_line[value] : '--')
		},
		{
			title: '型号',
			dataIndex: 'commodityModel',
			render: text => (text ? text : '--')
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			render: text => (text ? text : '--')
		},
		{
			title: '规格',
			ellipsis: { showTitle: true },
			dataIndex: 'displayName',
			render: (displayName, record) => {
				let txt =
					record.commoditySpecifications &&
					JSON.parse(record.commoditySpecifications)
						?.map((v: { name: string; value: string }) => {
							return v.name + '：' + v.value
						})
						?.join('；')
				return displayName ? (
					<Popover
						content={
							<div className={modules.displayName}>
								<div>{displayName}</div>
								<span>{txt}</span>
							</div>
						}
						placement="topLeft"
					>
						{displayName}
					</Popover>
				) : (
					'--'
				)
			}
		},
		{
			title: '原因',
			dataIndex: 'reason'
		}
	]
	return columns
}
export const modalTabColumns = (dict: any) => {
	const columns: ColumnsType<invoiceType> = [
		{
			title: '发票类型',
			width: '20%',
			dataIndex: 'type',
			render: text => dict?.finance_invoice_type[text]
		},
		{
			title: '发票抬头',
			width: '50%',
			dataIndex: 'invoiceTitle'
		},
		{
			title: '收票人',
			dataIndex: 'ticketCollector'
		}
	]
	return columns
}
