import { getInvoiceList } from '@/api/finance/invoicing'
import { Columns, FormData } from './interface'
import store from '@/store'

type Resolve = (value: Partial<Columns>[] | PromiseLike<Partial<Columns>[] | undefined> | undefined) => void

const invoiceMap: Record<string, Partial<Columns>[] | undefined> = {}
const map: Record<string, Resolve[]> = {}

const getInvoiceInfo = (id: number, cache: boolean = true) => {
	return new Promise<Partial<Columns>[] | undefined>(resolve => {
		if (invoiceMap[id] && cache) {
			resolve(invoiceMap[id])
		} else {
			map[id] = [...(map[id] ?? []), resolve]
			// 并发限制
			if (map[id].length === 1) {
				const params = { channelOutletsId: id }
				getInvoiceList(params).then(({ data }) => {
					invoiceMap[id] = data
					map[id].forEach(resolve => {
						resolve(data)
					})
					map[id] = []
				})
			}
		}
	})
}

const fromDataHandler = (values: Partial<FormData>, channelOutletsId?: number, id?: number) => {
	const { whole } = store.getState().counter.administrativeCode ?? {}
	const { registrationAddress, ticketCollectionAddress, ...reslut } = values
	const { code: registrationAddressCode, details: registrationDetailAddress } = registrationAddress ?? {}
	const [registrationProvinceCode, registrationCityCode, registrationDowntownCode] = registrationAddressCode ?? []
	const { code: ticketCollectionAddressCode, details: ticketCollectionDetailAddress } = ticketCollectionAddress ?? {
		code: []
	}
	const [ticketCollectionProvinceCode, ticketCollectionCityCode, ticketCollectionDowntownCode] =
		ticketCollectionAddressCode ?? []
	const params = {
		id,
		pageModule: 3,
		channelOutletsId,
		registrationProvinceCode,
		registrationProvinceName: whole?.[registrationProvinceCode],
		registrationCityCode,
		registrationCityName: whole?.[registrationCityCode],
		registrationDowntownCode,
		registrationDowntownName: whole?.[registrationDowntownCode],
		registrationDetailAddress,
		ticketCollectionProvinceCode,
		ticketCollectionProvinceName: whole?.[ticketCollectionProvinceCode],
		ticketCollectionCityCode,
		ticketCollectionCityName: whole?.[ticketCollectionCityCode],
		ticketCollectionDowntownCode,
		ticketCollectionDowntownName: whole?.[ticketCollectionDowntownCode],
		ticketCollectionDetailAddress,
		...reslut
	}
	return params
}

const filterKeysHandler = (map: Record<string, string>, type?: number) => {
	const filterKeysA = ['depositBank', 'branchBank', 'bankAccount', 'registrationAddress', 'registrationPhone']
	const filterKeysB = ['ticketCollector', 'contactPhone', 'ticketCollectionAddress']
	return Object.keys(map).filter(key => {
		const map: Record<string, string[]> = {
			2: filterKeysA,
			3: filterKeysB,
			4: filterKeysA.concat(filterKeysB),
			5: filterKeysB,
			6: filterKeysA.concat(filterKeysB)
		}
		return !map[type ?? 0]?.includes(key)
	})
}

export { getInvoiceInfo, fromDataHandler, filterKeysHandler }
