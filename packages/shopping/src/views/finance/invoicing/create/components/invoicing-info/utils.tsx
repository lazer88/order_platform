import { getInvoiceDefailt } from '@/api/finance/invoicing'
import { Columns as InvoiceColumns } from './invoice-select/interface'
import { AddressInfoHandlerProps } from './interface'
import { HistoryState } from '../../interface'

const getDefailtInvoice = (id: number) => {
	return new Promise<Partial<InvoiceColumns> | undefined>((resolve, reject) => {
		const params = { channelOutletsId: id }
		getInvoiceDefailt(params)
			.then(({ data }) => {
				resolve(data)
			})
			.catch(reject)
	})
}

const addressInfoHandler: AddressInfoHandlerProps = (...reslut) => {
	const [provinceCode, provinceName, cityCode, cityName, downtownCode, downtownName, details] = reslut
	if (!details) return
	return {
		code: [provinceCode, cityCode, downtownCode],
		region: [provinceName, cityName, downtownName],
		details
	}
}

const fromDataHandler = (
	values: Partial<InvoiceColumns>,
	historyState?: Partial<HistoryState> | null,
	current?: number
) => {
	const {
		registrationProvinceCode,
		registrationProvinceName,
		registrationCityCode,
		registrationCityName,
		registrationDowntownCode,
		registrationDowntownName,
		registrationDetailAddress,
		ticketCollectionProvinceCode,
		ticketCollectionProvinceName,
		ticketCollectionCityCode,
		ticketCollectionCityName,
		ticketCollectionDowntownCode,
		ticketCollectionDowntownName,
		ticketCollectionDetailAddress,
		...reslut
	} = values
	const formData = {
		...historyState?.[current ?? 0]?.formData,
		registrationAddress: addressInfoHandler(
			registrationProvinceCode,
			registrationProvinceName,
			registrationCityCode,
			registrationCityName,
			registrationDowntownCode,
			registrationDowntownName,
			registrationDetailAddress
		),
		ticketCollectionAddress: addressInfoHandler(
			ticketCollectionProvinceCode,
			ticketCollectionProvinceName,
			ticketCollectionCityCode,
			ticketCollectionCityName,
			ticketCollectionDowntownCode,
			ticketCollectionDowntownName,
			ticketCollectionDetailAddress
		),
		...reslut
	}
	return formData
}

export { getDefailtInvoice, addressInfoHandler, fromDataHandler }
