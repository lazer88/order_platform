import { getInvoiceReceiveAccountListByChannelId } from '@/api/finance/invoicing'
import { Columns } from './widgets/commodity/interface'
import { Columns as InvoiceInoColumns } from './widgets/invoice-select/content/interface'
import _ from 'lodash'

const getInvoiceReceiveAccountListByChannelOptions = (channelId: number = 0) => {
	return new Promise(resolve => {
		getInvoiceReceiveAccountListByChannelId({ channelId })
			.then(({ data }) => {
				resolve(data)
			})
			.catch(() => resolve([]))
	})
}

const getFormData = (formData: Partial<{ commodityList: Partial<Columns>[] }>) => {
	const { commodityList = [], ...rest } = formData
	return {
		...rest,
		commodityList: _.reject(commodityList, _.isEmpty)
	}
}

const getCommodityListMerge = (target: Partial<Columns>[], source: Partial<Columns>[] = []) => {
	return target.map(item => {
		const { id = 0 } = item
		const { currentInvoiceQuantity } = source.find(({ id: id_ }) => id_ === id) || {}
		return {
			...item,
			currentInvoiceQuantity
		}
	})
}

const getInvoiceInfoHander = (data: Partial<InvoiceInoColumns>) => {
	const {
		registrationProvinceCode,
		registrationCityCode,
		registrationDowntownCode,
		registrationDetailAddress,
		ticketCollectionProvinceCode,
		ticketCollectionCityCode,
		ticketCollectionDowntownCode,
		ticketCollectionDetailAddress,
		...rest
	} = data
	return {
		...rest,
		registrationAddress: {
			code: [registrationProvinceCode, registrationCityCode, registrationDowntownCode],
			details: registrationDetailAddress
		},
		ticketCollectionAddress: {
			code: [ticketCollectionProvinceCode, ticketCollectionCityCode, ticketCollectionDowntownCode],
			details: ticketCollectionDetailAddress
		}
	}
}

export { getInvoiceReceiveAccountListByChannelOptions, getFormData, getCommodityListMerge, getInvoiceInfoHander }
