import { getRelatedQuotationOptionsForDelivery } from '@/api/send-out-goods/send-order/add'
import {
	ICommodityTableItem,
	IRelatedQuotationOption
} from '@/views/send-out-goods/send-order/add/interface'
import { Form, Select, Spin, Tooltip } from '@shared/deps/antd'
import React, { FC, useMemo, useState } from '@shared/deps/react'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { getRelatedQuotationList, normalizeRelatedQuotationOption } from './related-options'

interface IProps {
	record: ICommodityTableItem
	index: number
	deliveryId?: number
}

const lineStyle: React.CSSProperties = {
	overflow: 'hidden',
	textOverflow: 'ellipsis',
	whiteSpace: 'nowrap'
}

const tooltipOverlayStyle: React.CSSProperties = {
	maxWidth: 720
}

const tooltipOverlayInnerStyle: React.CSSProperties = {
	whiteSpace: 'normal',
	wordBreak: 'break-all'
}

const RelatedQuotation: FC<IProps> = ({ record, index, deliveryId }) => {
	const [options, setOptions] = useState<IRelatedQuotationOption[]>([])
	const [loading, setLoading] = useState(false)
	const form = Form.useFormInstance()
	const relatedContractInfoId =
		Form.useWatch(['commodityDetails', index, 'relatedContractInfoId'], form) ?? record?.relatedContractInfoId
	const relatedFinanceQuotationPriceListId =
		Form.useWatch(['commodityDetails', index, 'relatedFinanceQuotationPriceListId'], form) ??
		record?.relatedFinanceQuotationPriceListId
	const relatedQuotationPriceCode =
		Form.useWatch(['commodityDetails', index, 'relatedQuotationPriceCode'], form) ?? record?.relatedQuotationPriceCode
	const relatedFinanceQuotationId =
		Form.useWatch(['commodityDetails', index, 'relatedFinanceQuotationId'], form) ?? record?.relatedFinanceQuotationId
	const relatedFinanceQuotationVersion =
		Form.useWatch(['commodityDetails', index, 'relatedFinanceQuotationVersion'], form) ??
		record?.relatedFinanceQuotationVersion
	const relatedQuotationUnshippedQty =
		Form.useWatch(['commodityDetails', index, 'relatedQuotationUnshippedQty'], form) ?? record?.relatedQuotationUnshippedQty
	const relatedQuotationCommodityModel =
		Form.useWatch(['commodityDetails', index, 'relatedQuotationCommodityModel'], form) ?? record?.relatedQuotationCommodityModel
	const relatedQuotationCommodityCode =
		Form.useWatch(['commodityDetails', index, 'relatedQuotationCommodityCode'], form) ?? record?.relatedQuotationCommodityCode
	const relatedQuotationProductionCode =
		Form.useWatch(['commodityDetails', index, 'relatedQuotationProductionCode'], form) ?? record?.relatedQuotationProductionCode

	const currentOption = useMemo<IRelatedQuotationOption | undefined>(() => {
		if (!relatedFinanceQuotationPriceListId) return void 0
		return {
			value: relatedFinanceQuotationPriceListId,
			label: relatedQuotationPriceCode || '',
			quotationId: relatedFinanceQuotationId || 0,
			quotationPriceListId: relatedFinanceQuotationPriceListId,
			quotationPriceCode: relatedQuotationPriceCode,
			quotationVersion: relatedFinanceQuotationVersion,
			unshippedQty: relatedQuotationUnshippedQty,
			commodityModel: relatedQuotationCommodityModel,
			commodityCode: relatedQuotationCommodityCode,
			productionCode: relatedQuotationProductionCode
		}
	}, [
		relatedFinanceQuotationPriceListId,
		relatedQuotationPriceCode,
		relatedFinanceQuotationId,
		relatedFinanceQuotationVersion,
		relatedQuotationUnshippedQty,
		relatedQuotationCommodityModel,
		relatedQuotationCommodityCode,
		relatedQuotationProductionCode
	])

	const getOptions = useMemoizedFn(async () => {
		if (!relatedContractInfoId) return
		setLoading(true)
		try {
			const { data } = await getRelatedQuotationOptionsForDelivery({
				conditionParamList: [
					{
						contractId: relatedContractInfoId,
						orderLineId: record?.id
					}
				],
				...(deliveryId ? { excludeDeliveryId: deliveryId } : {})
			})
			setOptions([
				...getRelatedQuotationList(data, record?.id).map(normalizeRelatedQuotationOption),
			])
		} finally {
			setLoading(false)
		}
	})

	const onChange = useMemoizedFn((value?: number) => {
		const option = options.find(item => item.value === value)
		const rowPath = ['commodityDetails', index]
		const currentRow = form.getFieldValue(rowPath)
		const nextRow = {
			...currentRow,
			relatedFinanceQuotationId: option?.quotationId,
			relatedFinanceQuotationPriceListId: option?.quotationPriceListId,
			relatedQuotationPriceCode: option?.quotationPriceCode,
			relatedFinanceQuotationVersion: option?.quotationVersion,
			relatedQuotationUnshippedQty: option?.unshippedQty,
			relatedQuotationCommodityModel: option?.commodityModel,
			relatedQuotationCommodityCode: option?.commodityCode,
			relatedQuotationProductionCode: option?.productionCode
		}
		const commodityDetails = form.getFieldValue('commodityDetails') || []
		const nextCommodityDetails = [...commodityDetails]
		nextCommodityDetails[index] = nextRow
		form.setFieldValue('commodityDetails', nextCommodityDetails)
		form.validateFields([['commodityDetails', index, 'relatedFinanceQuotationPriceListId']]).catch(() => {})
	})

	const renderOption = (option: IRelatedQuotationOption) => {
		const tooltipContent = (
			<div>
				<div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
					<span style={{ fontWeight: 600 }}>价格编号：{option.quotationPriceCode || '--'}</span>
					<span>未发数量：{option.unshippedQty ?? '--'}</span>
				</div>
				<div>型号：{option.commodityModel || '--'}</div>
				<div>
					商品编码：{option.commodityCode || '--'}；生产用编码：{option.productionCode || '--'}
				</div>
			</div>
		)
		const optionContent = (
			<div>
				<div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
					<span style={{ ...lineStyle, fontWeight: 600 }}>价格编号：{option.quotationPriceCode || '--'}</span>
					<span>未发数量：{option.unshippedQty ?? '--'}</span>
				</div>
				<div style={lineStyle}>型号：{option.commodityModel || '--'}</div>
				<div style={lineStyle}>
					商品编码：{option.commodityCode || '--'}；生产用编码：{option.productionCode || '--'}
				</div>
			</div>
		)
		return (
			<Tooltip
				title={tooltipContent}
				placement="topLeft"
				overlayStyle={tooltipOverlayStyle}
				overlayInnerStyle={tooltipOverlayInnerStyle}
			>
				<div>{optionContent}</div>
			</Tooltip>
		)
	}

	const renderLabel = (option?: IRelatedQuotationOption) => {
		if (!option) return null
		return (
			<Tooltip
				title={option.quotationPriceCode || '--'}
				placement="topLeft"
				overlayStyle={tooltipOverlayStyle}
				overlayInnerStyle={tooltipOverlayInnerStyle}
			>
				<span style={{ ...lineStyle, display: 'block' }}>{option.quotationPriceCode || '--'}</span>
			</Tooltip>
		)
	}

	const selectOptions = useMemo(() => {
		const optionMap = new Map<number, IRelatedQuotationOption>()
		options.forEach(option => optionMap.set(option.value, option))
		if (currentOption && !optionMap.has(currentOption.value)) optionMap.set(currentOption.value, currentOption)
		return [...optionMap.values()].map(option => ({
			value: option.value,
			label: option.quotationPriceCode || '--',
			data: option
		}))
	}, [currentOption, options])

	return (
		<Form.Item
			name={[index, 'relatedFinanceQuotationPriceListId']}
			rules={[{ required: true, message: '请选择关联报价单' }]}
		>
			<Spin spinning={loading}>
				<Select
					allowClear
					showSearch
					value={relatedFinanceQuotationPriceListId}
					disabled={!relatedContractInfoId || undefined}
					filterOption={false}
					style={{ width: '100%' }}
					placeholder="请选择关联报价单"
					options={selectOptions}
					optionRender={option => renderOption(option.data.data)}
					labelRender={option => renderLabel(selectOptions.find(item => item.value === option.value)?.data)}
					onChange={onChange}
					onClear={() => onChange(void 0)}
					onOpenChange={open => {
						if (open) getOptions()
					}}
				/>
			</Spin>
		</Form.Item>
	)
}

export default React.memo(RelatedQuotation)
