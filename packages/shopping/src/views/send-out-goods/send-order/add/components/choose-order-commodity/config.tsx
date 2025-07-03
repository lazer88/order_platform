import { Schema } from '@/components/form-render'
import { title } from 'process'
import { dict } from '../../config'
import { Form, FormInstance, Input, Popover, Typography } from '@shared/deps/antd'
import { ICommodityTableItem } from '../../interface'
import { toPrice } from '@/utils'
import { ChangeEvent, Key } from '@shared/deps/react'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'

/**
 * 搜索表单配置
 * @returns 表单配置
 */
export const getSchema = (): Schema => {
	const schema: Schema = {
		type: 'object',
		colon: false,
		column: 4,
		displayType: 'row',
		properties: {
			title1: {
				type: 'string',
				widget: 'titleBar',
				span: 24,
				props: {
					label: '客户及产品线'
				}
			},
			customer: {
				type: 'number',
				widget: 'select',
				title: '客户名称',
				placeholder: '请选择',
				rules: [{ required: true, message: '请选择客户' }],
				props: {
					options: []
				}
			},
			productLine: {
				type: 'number',
				widget: 'select',
				title: '产品线',
				placeholder: '请选择',
				hidden: '{{ !formData.customer}}',
				rules: [{ required: true, message: '请选择产品线' }],
				props: {
					options: []
				}
			},
			title2: {
				type: 'string',
				widget: 'titleBar',
				span: 24,
				props: {
					label: '选择订单'
				}
			},
			orderCodeAllLike: {
				type: 'string',
				title: '订单号',
				placeholder: '请输入订单号',
				max: 20,
				props: {
					allowClear: true
				}
			},
			orderType: {
				type: 'string',
				title: '订单类型',
				placeholder: '请选择订单类型',
				props: {
					options: dict.map.order_type
				}
			},
			commodityModelAllLike: {
				type: 'string',
				title: '型号',
				placeholder: '请输入型号',
				max: 32,
				widget: 'input'
			},
			commodityCodeAllLike: {
				type: 'string',
				title: '编码',
				max: 100,
				placeholder: '请输入编码',
				widget: 'input'
			},
			batchAllLike: {
				type: 'string',
				title: '批次号',
				placeholder: '请输入批次号',
				widget: 'input',
				max: 8,
				rules: [
					{ validator: (_: any, value: string) => /^[a-zA-Z0-9]*$/.test(value), message: '请输入字母和数字' }
				]
			},
			searchBtn: {
				type: 'html',
				widget: 'searchBtnPage',
				cellSpan: 3
			}
		}
	}
	return schema
}

export const getColumns = (
	form: FormInstance,
	selectedRowKeys: string | Key[],
	onQtyBlur: (e: ChangeEvent<HTMLInputElement>, record: ICommodityTableItem) => void,
	toOrderDetails: (id: number) => void
) => {
	const columns: ColumnsType<ICommodityTableItem> = [
		{
			title: '订单号',
			dataIndex: 'orderInfoCode',
			ellipsis: {
				showTitle: false
			},
			render: (text: string, record: ICommodityTableItem) => (
				<Popover content={text} placement="topLeft">
					<Typography.Link onClick={() => toOrderDetails(record.orderInfoId)}>{text}</Typography.Link>
				</Popover>
			)
		},
		{
			title: '订单行号',
			dataIndex: 'code',
			ellipsis: {
				showTitle: false
			},
			render: (text: string) => (
				<Popover content={text} placement="topLeft">
					{text}
				</Popover>
			)
		},
		{
			title: '型号',
			dataIndex: 'commodityModel',
			ellipsis: {
				showTitle: false
			},
			render: (text: string) => (
				<Popover content={text} placement="topLeft">
					{text}
				</Popover>
			)
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			ellipsis: {
				showTitle: false
			},
			render: (text: string) =>
				text ? (
					<Popover content={text} placement="topLeft">
						{text}
					</Popover>
				) : (
					'--'
				)
		},
		{
			title: '价格（元）',
			dataIndex: 'commodityPrice',
			render: (text: number, record: ICommodityTableItem) => (
				/*
				价格展示逻辑：
				1.noPriceAvailable为true，前端展示暂无二字
				2.noPriceAvailable为false，isShowPrice为true时,展示'--,--',
				3.isShowPrice为false或null时,展示commodityPrice
				*/
				<>
					{record?.isEstimatedPrice === true && (
						<span
							style={{
								border: '1px solid #f03c3c',
								borderRadius: '16px',
								padding: '2px 4px',
								color: '#F03C3C',
								background: '#fdebeb',
								marginRight: '6px'
							}}
						>
							预估
						</span>
					)}
					{(record.noPriceAvailable && '暂无') ||
						(record.isShowPrice === true && '￥--.--') ||
						(text && toPrice(text))}
				</>
			)
		},
		{
			title: '价格类型',
			dataIndex: 'commodityPriceType',
			ellipsis: {
				showTitle: false
			},
			render: (text: number, record: ICommodityTableItem) => {
				//  优先级：noPriceAvailable>isPriceTypeIsNone>priceType>specifiedPriceType>commodityPriceType
				const content = (
					<>
						{(record?.noPriceAvailable === true && '暂无') || (record.priceType && record.priceType) || (
							<>
								<span>
									{dict.map.commodity_price_type.find(
										(i: { label: string; value: number }) => i.value == text
									)?.label || ''}
								</span>
								{record.specifiedPriceName && <span>({record.specifiedPriceName})</span>}
							</>
						)}
					</>
				)
				return (
					<Popover content={content} placement="topLeft">
						{content}
					</Popover>
				)
			}
		},
		{
			title: '下单数量',
			dataIndex: 'commodityTotalQty'
		},
		{
			title: '批次号',
			dataIndex: 'batchNum'
		},
		{
			title: '产地',
			dataIndex: 'productionBase',
			render: (text: string) => <>{text ? dict.order_warehouse_info?.[text] : '--'}</>
		},
		{
			title: '排产时间',
			dataIndex: 'productionScheduleDate',
			render: (value: string) => <>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''}</>
		},
		{
			title: '完工数量',
			dataIndex: 'completionQty'
		},
		{
			title: '完工时间',
			dataIndex: 'completionDate',
			render: (value: string) => <>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''}</>
		},
		{
			title: '已申请发货数量',
			dataIndex: 'requestedShipmentQty'
		},
		{
			title: '未申请发货数量',
			dataIndex: 'notShippedQtySum'
		},
		{
			title: '本次申请数量',
			dataIndex: 'commodityQty',
			fixed: 'right',
			render: (text: string, record: ICommodityTableItem, index: number) => (
				<Form.Item
					name={[index, 'commodityQty']}
					initialValue={text}
					rules={[
						{
							required: true,
							validator: async (rule, value) => {
								if (value > record.notShippedQtySum) {
									throw new Error('不能超过未申请发货数量')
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
						...(selectedRowKeys.includes(record.code)
							? [{ required: true, message: '请填写本次申请发货数量' }]
							: [])
					]}
				>
					<Input style={{ width: '80px' }} onBlur={e => onQtyBlur(e, record)}></Input>
				</Form.Item>
			)
		}
	]
	return columns
}
