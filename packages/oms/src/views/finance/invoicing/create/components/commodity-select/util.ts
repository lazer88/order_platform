import dayjs from 'dayjs'
import { Columns } from './interface'
import { getChannelListByUser } from '@/api/finance/invoicing'

const getCheckboxProps = (record: Partial<Columns>, rows: Partial<Columns>[] = []) => {
	const { customerName, supplier, productLine, releaseQty = 0, commodityQty = 0, appliedInvoicesQty = 0 } = record
	const different = rows?.some(item => {
		return item?.customerName !== customerName || item.supplier !== supplier || item.productLine !== productLine
	})
	return {
		disabled: appliedInvoicesQty === releaseQty || commodityQty === appliedInvoicesQty || different
	}
}

const getFormData = (data: Partial<{ actualDeliveryTime: string[]; commodityTable: Partial<Columns>[] }>) => {
	const { actualDeliveryTime, commodityTable, ...rest } = data
	const [deliveryTimeStart, deliveryTimeStop] = actualDeliveryTime ?? []
	const actualDeliveryTimeStart = deliveryTimeStart ? dayjs(deliveryTimeStart).toJSON() : void 0
	const actualDeliveryTimeEnd = deliveryTimeStop
		? dayjs(deliveryTimeStop).add(23, 'hour').add(59, 'minute').add(59, 'second').toJSON()
		: void 0
	const formData = {
		actualDeliveryTimeStart,
		actualDeliveryTimeEnd,
		...rest
	}
	return formData
}

const getDifference = <T extends Record<string, any>>(target: T, source: T) => {
	const difference: Partial<T> = {}
	for (const key in target) {
		if (target[key] !== source[key]) {
			difference[key] = target[key]
		}
	}
	return difference
}

const getChannelOutletsOptions = () => {
	return new Promise<Partial<{ id: number; name: string }>[]>(resolve => {
		getChannelListByUser()
			.then(({ data }) => {
				const { outletsInfoList } = data ?? {}
				resolve(outletsInfoList ?? [])
			})
			.catch(() => resolve([]))
	})
}

export { getCheckboxProps, getFormData, getDifference, getChannelOutletsOptions }
