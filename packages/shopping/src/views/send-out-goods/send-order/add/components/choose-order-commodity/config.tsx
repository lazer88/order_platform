import { Schema } from '@/components/form-render'
import { dict } from '../../config'
import { Form, FormInstance, Input, Popover, Typography } from '@shared/deps/antd'
import { ICommodityTableItem } from '../../interface'
import React, { ChangeEvent, Key } from '@shared/deps/react'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@/components/table-config/interface'
import CommodityQty from './components/commodity-qty'
import CommodityPriceType from './components/commodity-price-type'
import CommodityPrice from './components/commodity-price'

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
			orderSource: {
				type: 'string',
				title: '订单来源',
				placeholder: '请选择订单来源',
				widget: 'select',
				props: {
					options: dict.map.order_source,
					allowClear: true
				}
			},
			pickUpMerchantNameLike: {
				type: 'string',
				title: '提货商家',
				placeholder: '请输入提货商家',
				widget: 'input',
				max: 255
			},
			wpOrderCodeLike: {
				type: 'string',
				title: '网批订单号',
				placeholder: '请输入网批订单号',
				widget: 'input',
				max: 17,
				rules: [
					{ validator: (_: any, value: string) => !value || /^[0-9]*$/.test(value), message: '请输入数字' }
				]
			},
			searchBtn: {
				type: 'html',
				widget: 'searchBtnPage',
				cellSpan: 4
			}
		}
	}
	return schema
}

export const getColumns = (
	onQtyBlur: (e: ChangeEvent<HTMLInputElement>, code: string) => void,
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
			title: '订单来源',
			dataIndex: 'orderSource',
			render: (text: number) => <>{text ? dict.order_source?.[text] : '--'}</>
		},
		{
			title: '网批订单号',
			dataIndex: 'wpOrderCode',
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
			title: '提货商家',
			dataIndex: 'pickUpMerchantName',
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
			render: (text: number, record: ICommodityTableItem, index: number) => {
				const { isEstimatedPrice, noPriceAvailable, isShowPrice } = record
				return (
					<CommodityPrice
						key={index}
						isEstimatedPrice={isEstimatedPrice}
						noPriceAvailable={noPriceAvailable}
						isShowPrice={isShowPrice}
						commodityPrice={text}
					/>
				)
			}
		},
		{
			title: '价格类型',
			dataIndex: 'commodityPriceType',
			ellipsis: {
				showTitle: false
			},
			render: (text: number, record: ICommodityTableItem, index: number) => {
				const { noPriceAvailable, priceType, specifiedPriceName } = record
				return (
					<CommodityPriceType
						key={index}
						noPriceAvailable={noPriceAvailable}
						priceType={priceType}
						commodityPriceType={text}
						specifiedPriceName={specifiedPriceName}
					/>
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
            required: true,
			dataIndex: 'commodityQty',
			fixed: 'right',
            
			render: (text: string, record: ICommodityTableItem, index: number) => {
				const { notShippedQtySum, code } = record
				return (
					<CommodityQty
						key={index}
						index={index}
						initialValue={text}
						onQtyBlur={onQtyBlur}
						code={code}
						notShippedQtySum={notShippedQtySum}
					/>
				)
			}
		}
	]
	return columns
}
