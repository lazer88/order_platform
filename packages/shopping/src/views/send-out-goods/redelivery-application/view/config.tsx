import { Schema } from '@/components/form-render'
import { dict } from '../config'
import { map } from '../create/config'
import React, { createContext } from '@shared/deps/react'
import { RedevelopmentFailRecord, State } from './interface'
import { BaseType, ColumnsType, Space, Typography } from '@shared/deps/antd'
import Template from '@/components/template'

interface SchemaHandlerProps {
	action: ACTION_STATUS
	suffix: React.FC<Record<string, any>>
}

type SFC = (config: Partial<SchemaHandlerProps>) => Schema

enum ACTION_STATUS {
	VIEW = 1,
	APPROVAL = 2,
	UPLOAD_PAYMENT_FILE = 3,
	UPDATE_LOGISTICS_INFO = 4
}

const ViewContext = createContext<Partial<State>>({})

const headerSchema = [
	{
		title: '创建人',
		dataIndex: 'createdName'
	},
	{
		title: '销售公司',
		dataIndex: 'rootOrgName'
	}
]

const failRecordColumns: ColumnsType<Partial<RedevelopmentFailRecord>> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (text, record, index) => {
			return index + 1
		}
	},
	{
		width: 180,
		title: '发货计划行号',
		dataIndex: 'originalDeliveryPlanItemCode',
		render: (text, record) => {
			const { orderDeliveryPlanItemCode, originalDeliveryPlanItemCode } = record
			return orderDeliveryPlanItemCode || originalDeliveryPlanItemCode
		}
	},
	{
		width: 180,
		title: '商品型号',
		dataIndex: 'commodityModel'
	},
	{
		title: '失败原因',
		render: (text, record) => {
			const { omsOperateResultMessage, submitResultMessage } = record
			return omsOperateResultMessage || submitResultMessage
		}
	}
]

const schemaFactory: SFC = config => {
	const { VIEW, UPLOAD_PAYMENT_FILE, APPROVAL } = ACTION_STATUS
	const { action = VIEW, suffix } = config
	return {
		type: 'object',
		displayType: 'row',
		column: 3,
		labelCol: 8,
		fieldCol: 16,
		readOnly: true,
		properties: {
			title_b: {
				type: 'html',
				readOnlyWidget: 'titleBar',
				span: 24,
				fieldCol: 24,
				props: {
					name: '配送信息'
				}
			},
			deliveryType: {
				type: 'string',
				title: '配送类型',
				widget: 'select',
				enum: Object.keys(dict.order_delivery_type ?? {}),
				enumNames: Object.values(dict.order_delivery_type ?? {}) as string[],
				readOnly: true
			},
			deliveryMethod: {
				type: 'string',
				title: '配送方式',
				widget: 'select',
				enum: Object.keys(dict.order_delivery_method ?? {}),
				enumNames: Object.values(dict.order_delivery_method ?? {}) as string[],
				readOnly: true
			},
			pickupTime: {
				type: 'string',
				title: '自提时间',
				hidden: `{{ formData.deliveryMethod !== '2' }}`
			},
			warehouseCode: {
				type: 'string',
				title: `{{ formData.deliveryMethod === '2' ? '提货基地' :  '指定发货基地' }}`,
				widget: 'select',
				enum: Object.keys(dict.order_warehouse_info ?? {}),
				enumNames: Object.keys(dict.order_warehouse_info ?? {}).map(
					key => `${key}-${dict.order_warehouse_info?.[key]}`
				)
			},
			multiplePlacesUnload: {
				type: 'number',
				title: '是否两地卸货',
				hidden: `{{ formData.deliveryType !== '2' }}`,
				widget: 'radio',
				default: 1,
				enum: [2, 1],
				enumNames: ['是', '否']
			},
			compactVehicleReason: {
				type: 'string',
				title: '中小车原因',
				placeholder: '请输入中小车原因',
				hidden: `{{ formData.deliveryType !== '2' || formData.deliveryMethod !== '4' }}`,
				fieldCol: 18,
				span: 16
			},
			vehicleSpecificationsList: {
				type: 'string',
				title: '车型规格',
				placeholder: '请选择车型规格',
				tooltip: '现场可进的车型规格',
				widget: 'select',
				hidden: `{{ formData.deliveryType !== '2' || formData.deliveryMethod !== '4' }}`,
				props: {
					mode: 'multiple',
					options: map.order_delivery_vehicle_specifications
				}
			},
			selfPickupFile: {
				type: 'array',
				title: '自提函',
				readOnlyWidget: 'fileView',
				hidden: `{{ formData.deliveryMethod !== '2' }}`
			},
			orderRedeliveryApplyList: {
				type: 'array',
				widget: 'orderRedeliveryApplyList',
				items: {
					type: 'object',
					displayType: 'row',
					column: 3,
					labelCol: 8,
					fieldCol: 16,
					readOnly: true,
					properties: {
						t1: {
							type: 'html',
							readOnlyWidget: 'title',
							span: 24,
							props: {
								name: '收货人信息',
								suffix
							}
						},
						consigneeName: {
							type: 'string',
							title: '收货人姓名'
						},
						consigneeAddress: {
							type: 'string',
							title: '收货地址',
							readOnlyWidget: 'textView',
							hidden: `{{ formData.deliveryMethod === '2' }}`,
							props: {
								defaultValue: (value?: Partial<{ names: string[] }>) => {
									const { names = [] } = value ?? {}
									const [provinceName = '', cityName = '', areaName = ''] = names
									return `${provinceName}${cityName}${areaName}****`
								}
							}
						},
						consigneePhoneNumber: {
							type: 'string',
							title: '收货人电话',
							readOnlyWidget: 'textView',
							props: {
								defaultValue: (value?: string) => {
									return value?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
								}
							}
						},
						idCardNumber: {
							type: 'string',
							title: '身份证号',
							readOnlyWidget: 'textView',
							hidden: `{{ formData.deliveryType === '1' }}`,
							props: {
								defaultValue: (value?: string) => {
									return value?.replace(/(.{3}).*(.{3})/, '$1****$2')
								}
							}
						},
						licensePlateNumber: {
							type: 'string',
							title: '车牌号',
							readOnlyWidget: 'textView',
							hidden: `{{ formData.deliveryMethod !== '2' }}`,
							props: {
								defaultValue: (value?: string) => {
									return value?.replace(/(.{2}).*(.{3})/, '$1**$2')
								}
							}
						},
						t2: {
							type: 'html',
							readOnlyWidget: 'title',
							span: 24,
							props: {
								name: '货物信息'
							}
						},
						redevelopmentPlanItemList: {
							type: 'array',
							widget: 'redeliveryCommodityInfoList',
							readOnly: false,
							span: 24
						}
					}
				}
			},
			t5: {
				type: 'html',
				readOnlyWidget: 'title',
				hidden: `{{ !formData.deliveryItemDTOList?.length }}`,
				span: 24,
				props: {
					name: '发货明细'
				}
			},
			deliveryItemDTOList: {
				type: 'array',
				readOnlyWidget: 'table',
				hidden: `{{ !formData.deliveryItemDTOList?.length }}`,
				span: 24,
				fieldCol: 24,
				props: {
					columns: [
						{
							fixed: 'left',
							align: 'center',
							width: 70,
							title: '序号',
							render: (value: any, record: Partial<{}>, index: number) => index + 1
						},
						{
							title: '发货单号',
							dataIndex: 'orderDeliveryInfoCode'
						},
						{
							title: '发货单计划明细行号',
							dataIndex: 'orderDeliveryPlanItemCode'
						},
						{
							title: 'OMS订单行号',
							dataIndex: 'omsOrderItemCode'
						},
						{
							title: '明细行状态',
							dataIndex: 'deliveryPlanItemStatus',
							render: (value: number) => {
								const TYPE_MAP = {
									secondary: [81],
									success: [82, 134, 136, 137],
									warning: [83, 135, 143],
									danger: [73],
									link: [133, 142]
								}
								const [type] = (Object.entries(TYPE_MAP).find(([key, list]) => list.includes(value)) ??
									[]) as unknown as [BaseType]
								const content = dict.order_delivery_detail_status?.[value]
								return (
									<Template
										open={(type as string) === 'link'}
										fillers={
											<Typography.Text type={type} strong>
												{content}
											</Typography.Text>
										}
									>
										<Typography.Link strong>{content}</Typography.Link>
									</Template>
								)
							}
						},
						{
							title: '发货基地',
							dataIndex: 'warehouseCode',
							render: (value: string) => {
								return dict.order_warehouse_info?.[value]
							}
						},
						{
							title: '商品型号',
							dataIndex: 'commodityModel'
						},
						{
							title: '商品编码',
							dataIndex: 'commodityCode'
						},
						{
							title: '发货批次号',
							dataIndex: 'deliveryBatchNum'
						},
						{
							title: '销售单号',
							dataIndex: 'erpDTOList',
							render: (
								value: Partial<{ erpOrderCode: string; orderDeliveryPlanItemId: number }>[],
								record: Partial<{
									originalDeliveryPlanItemId: number
								}>
							) => {
								const { originalDeliveryPlanItemId } = record
								const content = value?.length
									? value.map((item, index) => {
											const { orderDeliveryPlanItemId, erpOrderCode } = item
											return (
												<Template
													open={orderDeliveryPlanItemId !== originalDeliveryPlanItemId}
													fillers={erpOrderCode}
													key={index}
												>
													<Typography.Link>{erpOrderCode}</Typography.Link>
												</Template>
											)
									  })
									: '--'
								return <Space direction="vertical">{content}</Space>
							}
						},
						{
							align: 'right',
							title: '商品数量',
							dataIndex: 'commodityQty'
						},
						{
							align: 'right',
							title: '已下达数',
							dataIndex: 'releaseQty'
						},
						{
							align: 'right',
							title: '已排车数量',
							dataIndex: 'allocatedQty'
						},
						{
							align: 'right',
							title: '已发货数量',
							dataIndex: 'shippedQty'
						},
						{
							align: 'right',
							title: '已签收数量',
							dataIndex: 'signedQty'
						}
					],
					scroll: {
						x: 3000
					}
				}
			},
			t2: {
				type: 'html',
				readOnlyWidget: 'title',
				span: 24,
				hidden: `{{ !(formData.deliveryMethod === '4' || formData.payPriceDifference) }}`,
				props: {
					name: '补差信息'
				}
			},
			payPriceDifference: {
				type: 'number',
				title: '是否需补差',
				widget: 'radio',
				enum: [1, 0],
				enumNames: ['是', '否'],
				hidden: '{{ !formData.payPriceDifference }}'
			},
			multiplePlacesUnloadDistance: {
				type: 'number',
				title: '两地距离（公里）',
				hidden: '{{ !formData.payPriceDifference || formData.multiplePlacesUnload === 1 }}'
			},
			compensationPrice: {
				type: 'number',
				title: `{{ formData.multiplePlacesUnload === 1 ? '补差费用（元）' : '两地补差费用（元）' }}`,
				hidden: `{{ !formData.payPriceDifference || formData.multiplePlacesUnload !== 1 && !formData.multiplePlacesUnloadDistance }}`
			},
			insufficientVehicleCompensationPrice: {
				type: 'number',
				title: '不满车补差费用（元）',
				hidden: `{{ !formData.payPriceDifference || formData.multiplePlacesUnload === 1 }}`
			},
			priceDifferenceTotal: {
				type: 'number',
				title: '补差费用（元）',
				hidden: `{{ !formData.payPriceDifference || formData.multiplePlacesUnload === 1 }}`
			},
			paymentAccountId: {
				type: 'array',
				title: '打款信息',
				readOnlyWidget: 'paymentAccountInfo',
				span: 24,
				hidden: '{{ !formData.payPriceDifference }}'
			},
			vehicleAllocationPlan: {
				type: 'array',
				title: '车型与数量',
				readOnlyWidget: 'table',
				span: 24,
				hidden: `{{ formData.deliveryMethod !== '4' }}`,
				props: {
					columns: [
						{
							width: 180,
							title: '车型',
							dataIndex: 'vehicleSpecifications',
							render: (value: string) => {
								return dict.order_delivery_vehicle_specifications?.[value]
							}
						},
						{
							title: '数量',
							dataIndex: 'qty'
						}
					]
				}
			},
			t3: {
				type: 'html',
				readOnlyWidget: 'title',
				span: 24,
				hidden: `{{ ${action === VIEW} ? !formData.paymentProof?.length : ${action !== UPLOAD_PAYMENT_FILE} }}`,
				props: {
					name: '销售公司打款信息'
				}
			},
			// 打款证明
			paymentProof: {
				type: 'array',
				title: '打款证明',
				widget: 'inlineUpload',
				readOnlyWidget: 'fileView',
				readOnly: action !== UPLOAD_PAYMENT_FILE,
				tooltip: '支持扩展名：.jpeg .jpg .doc .docx .pdf .jpg',
				rules: [{ required: true, message: '请上传打款证明' }],
				hidden: `{{ ${action === VIEW} ? !formData.paymentProof?.length : ${action !== UPLOAD_PAYMENT_FILE} }}`,
				props: {
					accept: '.jpeg,.jpg,.doc,.docx,.pdf,.jpg'
				}
			},
			// 开票信息
			invoicingInfo: {
				type: 'string',
				title: '开票信息',
				placeholder: '请输入开票信息',
				widget: 'textArea',
				span: 16,
				readOnly: action !== UPLOAD_PAYMENT_FILE,
				rules: [{ required: true, message: '请输入开票信息' }],
				hidden: `{{ ${action === VIEW} ? !formData.paymentProof?.length : ${action !== UPLOAD_PAYMENT_FILE} }}`,
				props: {
					maxLength: 256
				}
			},
			// 电子发票
			invoice: {
				type: 'array',
				title: '电子发票',
				readOnlyWidget: 'fileView',
				hidden: `{{ !formData.paymentProof?.length }}`
			},
			t7: {
				type: 'html',
				readOnlyWidget: 'title',
				span: 24,
				hidden: '{{ !formData.applyFailRecord?.length }}',
				props: {
					name: '提交改发失败记录'
				}
			},
			applyFailRecord: {
				type: 'array',
				span: 24,
				fieldCol: 24,
				readOnlyWidget: 'table',
				hidden: '{{ !formData.applyFailRecord?.length }}',
				props: {
					header: '以下商品不能提交改发申请，请查看具体失败原因：',
					columns: failRecordColumns
				}
			},
			t8: {
				type: 'html',
				readOnlyWidget: 'title',
				span: 24,
				hidden: '{{ !formData.failRecord?.length }}',
				props: {
					name: '改发失败记录'
				}
			},
			failRecord: {
				type: 'array',
				span: 24,
				fieldCol: 24,
				readOnlyWidget: 'table',
				hidden: '{{ !formData.failRecord?.length }}',
				props: {
					header: '以下商品改发失败，请查看具体失败原因：',
					columns: failRecordColumns
				}
			},
			t9: {
				type: 'html',
				readOnlyWidget: 'title',
				span: 24,
				hidden: action === APPROVAL,
				props: {
					name: '审批记录'
				}
			},
			progress: {
				type: 'array',
				span: 24,
				fieldCol: 24,
				readOnlyWidget: 'progress',
				hidden: action === APPROVAL
			}
		}
	}
}

export { ACTION_STATUS, ViewContext, failRecordColumns, headerSchema, schemaFactory }
