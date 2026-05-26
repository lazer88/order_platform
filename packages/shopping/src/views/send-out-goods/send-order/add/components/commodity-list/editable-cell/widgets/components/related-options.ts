import {
	IRelatedContractApiItem,
	IRelatedContractOption,
	IRelatedQuotationApiItem,
	IRelatedQuotationOption
} from '@/views/send-out-goods/send-order/add/interface'

const getNumber = (item: Record<string, unknown>, keys: string[]) => {
	const value = keys.map(key => item[key]).find(value => value !== void 0 && value !== null && value !== '')
	return Number(value || 0)
}

const getString = (item: Record<string, unknown>, keys: string[]) => {
	const value = keys.map(key => item[key]).find(value => value !== void 0 && value !== null && value !== '')
	return value === void 0 || value === null ? void 0 : String(value)
}

export const getContractDisplayText = (option?: Partial<IRelatedContractOption>) => {
	if (!option) return ''
	const code = option.contractCompanyCode || option.contractCode || ''
	const name = option.contractName || ''
	if (code && name) return `${code}(${name})`
	return code || name
}

export const normalizeRelatedContractOption = (item: IRelatedContractApiItem): IRelatedContractOption => {
	const source = item as Record<string, unknown>
	const contractInfoId = getNumber(source, ['id'])
	const contractCode = getString(source, ['contractNo', 'contractCode', 'code'])
	const contractCompanyCode = getString(source, ['companyNo', 'contractCompanyCode', 'companyCode'])
	const contractName = getString(source, ['contractName', 'name'])
	const label = getContractDisplayText({ contractCode, contractCompanyCode, contractName })

	return {
		value: contractInfoId,
		label,
		contractInfoId,
		contractCode,
		contractCompanyCode,
		contractName
	}
}

export const normalizeRelatedQuotationOption = (item: IRelatedQuotationApiItem): IRelatedQuotationOption => {
	const source = item as Record<string, unknown>
	const quotationId = getNumber(source, ['quotationId'])
	const quotationPriceListId = getNumber(source, ['quotationPriceListId'])
	const quotationPriceCode = getString(source, ['priceCode'])
	const quotationVersion = getString(source, ['version'])
	const unshippedQty =
		getString(source, ['unshippedQuantity']) ?? (getNumber(source, ['unshippedQuantity']) || void 0)
	const commodityModel = getString(source, ['commodityModel'])
	const commodityCode = getString(source, ['commodityCode'])
	const productionCode = getString(source, ['productionCode'])

	return {
		value: quotationPriceListId,
		label: quotationPriceCode || '',
		quotationId,
		quotationPriceListId,
		quotationPriceCode,
		quotationVersion,
		unshippedQty,
		commodityModel,
		commodityCode,
		productionCode
	}
}

export const getRelatedQuotationList = (data: IRelatedQuotationApiItem[], orderLineId?: number) => {
	return data.filter(item => !orderLineId || Number(item.orderLineId) === Number(orderLineId))
}
