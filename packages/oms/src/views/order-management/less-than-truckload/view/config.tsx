import { Schema } from '@/components/form-render'
import {
	ACTION_STATUS,
	dict,
	map,
	ORDER_WAREHOUSE_INFO,
	headerSchema,
	failRecordColumns
} from '../../redelivery-application/view/config'
import { BaseType, Space, Typography } from '@shared/deps/antd'
import Template from '@/components/template'

interface SchemaHandlerProps {
	action: ACTION_STATUS
	taskName: string
	uneditableFieldTags: string[]
	visibleFieldTags: string[]
	suffix: React.FC<Record<string, any>>
}

type SFC = (config: Partial<SchemaHandlerProps>) => Schema

enum TASK_NAME {
	JD = '基地人员审批',
	XS = '销售公司选择发运方案',
	SJB = '商经部计划科审批'
}

const schemaFactory: SFC = config => {
	const { VIEW, UPLOAD_INVOICE_FILE, APPROVAL } = ACTION_STATUS
	const { action = VIEW, taskName = '', suffix, visibleFieldTags, uneditableFieldTags } = config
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
					name: '配送信息',
					suffix
				}
			},
			deliveryMethod: {
				type: 'string',
				title: '配送方式',
				widget: 'select',
				enum: Object.keys(dict.order_delivery_method ?? {}),
				enumNames: Object.values(dict.order_delivery_method ?? {}) as string[],
				readOnly: true
			},
			warehouseCode: {
				type: 'string',
				title: '指定发货基地',
				widget: 'select',
				enum: Object.keys(dict.order_warehouse_info ?? {}),
				enumNames: Object.keys(dict.order_warehouse_info ?? {}).map(
					key => `${key}-${dict.order_warehouse_info?.[key]}`
				)
			},
			logisticsCompany: {
				type: 'string',
				title: '物流公司',
				widget: 'select',
				rules: [{ required: true, message: '请选择物流公司' }],
				props: {
					options: map?.order_logistics_company_client
				}
			},
			acceptSetPacking: {
				type: 'number',
				title: '接受机组包装费',
				widget: 'radio',
				default: 1,
				enum: [1, 0],
				enumNames: ['是', '否']
			},
			isInsured: {
				type: 'number',
				title: '是否需保价',
				widget: 'radio',
				default: 1,
				enum: [1, 0],
				enumNames: ['是', '否']
			},
			// 保价金额
			insuredAmount: {
				type: 'number',
				title: '保价金额',
				placeholder: '请输入保价金额',
				hidden: `{{ formData.isInsured !== 1 }}`,
				widget: 'inputNumber',
				rules: [{ required: true, message: '请输入保价金额' }],
				props: {
					min: 1,
					max: 1000000,
					precision: 2
				}
			},
			// 收货人姓名
			consigneeName: {
				type: 'string',
				title: '收货人姓名',
				placeholder: '请输入收货人姓名',
				props: {
					allowClear: true,
					maxLength: 50
				}
			},
			// 收货人地址
			consigneeAddress: {
				type: 'object',
				title: '收货人地址',
				span: 16,
				readOnlyWidget: 'textView',
				props: {
					defaultValue: (value?: Partial<{ names: string[] }>) => {
						const { names = [] } = value ?? {}
						const [provinceName = '', cityName = '', areaName = ''] = names
						return `${provinceName}${cityName}${areaName}****`
					}
				}
			},
			// 收货人电话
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
			t3: {
				type: 'html',
				readOnly: true,
				readOnlyWidget: 'title',
				span: 24,
				fieldCol: 24,
				props: {
					name: '商品明细'
				}
			},
			redevelopmentPlanItemList: {
				type: 'array',
				widget: 'commodityInfo',
				span: 24,
				fieldCol: 24,
				readOnly: false
			},
			t10: {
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
			t4: {
				type: 'html',
				readOnlyWidget: 'title',
				span: 24,
				hidden: !visibleFieldTags?.includes('finalProductStorageRemark'),
				props: {
					name: '备注说明'
				}
			},
			finalProductStorageRemark: {
				type: 'string',
				title: '成品库备注',
				placeholder: '请输入备注',
				widget: 'textArea',
				span: 24,
				readOnly: uneditableFieldTags?.includes('finalProductStorageRemark') || action === VIEW,
				hidden: !visibleFieldTags?.includes('finalProductStorageRemark'),
				props: {
					maxLength: 500,
					allowClear: true
				}
			},
			t5: {
				type: 'html',
				readOnlyWidget: 'title',
				span: 24,
				props: {
					name: '零担发运信息'
				}
			},
			ltlInfoList: {
				type: 'array',
				title: '零担信息',
				// readOnly: taskName !== TASK_NAME.JD,
				// widget: 'ltlInfo',
				readOnlyWidget: 'ltlInfo',
				span: 24,
				required: `{{ formData.logisticsCompany !== 'SF' }}`,
				props: {
					taskName
				}
			},
			t6: {
				type: 'html',
				readOnlyWidget: 'title',
				span: 24,
				hidden: `{{ !formData.paymentProof?.length }}`,
				props: {
					name: '销售公司打款信息'
				}
			},
			// 打款证明
			paymentProof: {
				type: 'array',
				title: '打款证明',
				readOnlyWidget: 'fileView',
				tooltip: '支持扩展名：.jpeg .jpg .doc .docx .pdf .jpg',
				rules: [{ required: true, message: '请上传打款证明' }],
				hidden: `{{ !formData.paymentProof?.length }}`
			},
			// 开票信息
			invoicingInfo: {
				type: 'string',
				title: '开票信息',
				placeholder: '请输入开票信息',
				widget: 'textArea',
				span: 16,
				rules: [{ required: true, message: '请输入开票信息' }],
				hidden: `{{ !formData.paymentProof?.length }}`,
				props: {
					maxLength: 256
				}
			},
			// 电子发票
			invoice: {
				type: 'array',
				title: '电子发票',
				widget: 'inlineUpload',
				readOnlyWidget: 'fileView',
				readOnly: action !== UPLOAD_INVOICE_FILE,
				hidden: `{{ ${action === VIEW} ? !formData.paymentProof?.length : ${action !== UPLOAD_INVOICE_FILE} }}`,
				rules: [{ required: true, message: '请上传电子发票' }],
				props: {
					accept: '.jpeg,.jpg,.doc,.docx,.pdf,.jpg'
				}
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
					columns: failRecordColumns,
					rowKey: 'id'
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

export { ACTION_STATUS, TASK_NAME, headerSchema, dict, map, schemaFactory, ORDER_WAREHOUSE_INFO }
