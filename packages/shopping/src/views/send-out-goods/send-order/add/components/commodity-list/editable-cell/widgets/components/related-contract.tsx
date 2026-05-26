import { getRelatedContractOptionsForDelivery } from '@/api/send-out-goods/send-order/add'
import { ICommodityTableItem, IRelatedContractOption } from '@/views/send-out-goods/send-order/add/interface'
import { Form, Select, Spin, Tooltip } from '@shared/deps/antd'
import React, { FC, useMemo, useState } from '@shared/deps/react'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { getContractDisplayText, normalizeRelatedContractOption } from './related-options'

interface IProps {
	record: ICommodityTableItem
	index: number
}

const ellipsisStyle: React.CSSProperties = {
	overflow: 'hidden',
	textOverflow: 'ellipsis',
	whiteSpace: 'nowrap'
}

const tooltipOverlayStyle: React.CSSProperties = {
	maxWidth: 520
}

const tooltipOverlayInnerStyle: React.CSSProperties = {
	whiteSpace: 'normal',
	wordBreak: 'break-all'
}

const RelatedContract: FC<IProps> = ({ record, index }) => {
	const [options, setOptions] = useState<IRelatedContractOption[]>([])
	const [loading, setLoading] = useState(false)
	const form = Form.useFormInstance()
	const relatedContractInfoId =
		Form.useWatch(['commodityDetails', index, 'relatedContractInfoId'], form) ?? record?.relatedContractInfoId
	const relatedContractCode = Form.useWatch(['commodityDetails', index, 'relatedContractCode'], form) ?? record?.relatedContractCode
	const relatedContractCompanyCode =
		Form.useWatch(['commodityDetails', index, 'relatedContractCompanyCode'], form) ?? record?.relatedContractCompanyCode
	const relatedContractName = Form.useWatch(['commodityDetails', index, 'relatedContractName'], form) ?? record?.relatedContractName

	const currentOption = useMemo<IRelatedContractOption | undefined>(() => {
		if (!relatedContractInfoId) return void 0
		const option = {
			value: relatedContractInfoId,
			contractInfoId: relatedContractInfoId,
			contractCode: relatedContractCode,
			contractCompanyCode: relatedContractCompanyCode,
			contractName: relatedContractName
		}
		return {
			...option,
			label: getContractDisplayText(option)
		}
	}, [
		relatedContractInfoId,
		relatedContractCode,
		relatedContractCompanyCode,
		relatedContractName
	])

	const getOptions = useMemoizedFn(async () => {
		if (!record?.orderInfoId) return
		setLoading(true)
		try {
			const { data } = await getRelatedContractOptionsForDelivery([record.orderInfoId])
			const contractMap = data?.contractWithProjectDTOListMap ?? {}
			const contractList = Object.prototype.hasOwnProperty.call(contractMap, record.orderInfoId)
				? contractMap[record.orderInfoId] ?? []
				: data?.contractWithOutProjectDTOList || []
			setOptions(contractList.map(normalizeRelatedContractOption))
		} finally {
			setLoading(false)
		}
	})

	const clearRelatedQuotation = (nextRow: ICommodityTableItem) => ({
		...nextRow,
		relatedFinanceQuotationId: void 0,
		relatedFinanceQuotationPriceListId: void 0,
		relatedQuotationPriceCode: void 0,
		relatedFinanceQuotationVersion: void 0,
		relatedQuotationUnshippedQty: void 0,
		relatedQuotationCommodityModel: void 0,
		relatedQuotationCommodityCode: void 0,
		relatedQuotationProductionCode: void 0
	})

	const onChange = useMemoizedFn((value?: number) => {
		const option = options.find(item => item.value === value)
		const rowPath = ['commodityDetails', index]
		const currentRow = form.getFieldValue(rowPath)
		const nextRow = clearRelatedQuotation({
			...currentRow,
			relatedContractInfoId: option?.contractInfoId,
			relatedContractCode: option?.contractCode,
			relatedContractCompanyCode: option?.contractCompanyCode,
			relatedContractName: option?.contractName
		})
		const commodityDetails = form.getFieldValue('commodityDetails') || []
		const nextCommodityDetails = [...commodityDetails]
		nextCommodityDetails[index] = nextRow
		form.setFieldValue('commodityDetails', nextCommodityDetails)
		form.validateFields([['commodityDetails', index, 'relatedContractInfoId']]).catch(() => {})
	})

	const selectOptions = useMemo(() => {
		const optionMap = new Map<number, IRelatedContractOption>()
		options.forEach(option => optionMap.set(option.value, option))
		if (currentOption && !optionMap.has(currentOption.value)) optionMap.set(currentOption.value, currentOption)
		return [...optionMap.values()].map(option => ({
			value: option.value,
			label: getContractDisplayText(option),
			data: option
		}))
	}, [currentOption, options])

	const renderOption = (option: IRelatedContractOption) => {
		const text = getContractDisplayText(option)
		return (
			<Tooltip
				title={text}
				placement="topLeft"
				overlayStyle={tooltipOverlayStyle}
				overlayInnerStyle={tooltipOverlayInnerStyle}
			>
				<div style={ellipsisStyle}>{text}</div>
			</Tooltip>
		)
	}

	const renderLabel = (option?: Partial<IRelatedContractOption>) => {
		const text = getContractDisplayText(option)
		if (!text) return null
		return (
			<Tooltip
				title={text}
				placement="topLeft"
				overlayStyle={tooltipOverlayStyle}
				overlayInnerStyle={tooltipOverlayInnerStyle}
			>
				<span style={{ ...ellipsisStyle, display: 'block' }}>{text}</span>
			</Tooltip>
		)
	}

	return (
		<Form.Item name={[index, 'relatedContractInfoId']} rules={[{ required: true, message: '请选择关联合同' }]}>
			<Spin spinning={loading}>
				<Select
					allowClear
					showSearch
					value={relatedContractInfoId}
					filterOption={false}
					style={{ width: '100%' }}
					placeholder="请选择关联合同"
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

export default React.memo(RelatedContract)
