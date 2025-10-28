import { FormData } from './interface'
import store from '@/store'

const fromDataHandler = (value: Partial<FormData>, options: Partial<{ id: number; channelOutletsId: number }> = {}) => {
	const { whole } = store.getState().counter.administrativeCode ?? {}
	const { registrationAddress, ticketCollectionAddress, ...reslut } = value
	const { code: registrationAddressCode, details: registrationDetailAddress } = registrationAddress ?? {}
	const [registrationProvinceCode, registrationCityCode, registrationDowntownCode] = registrationAddressCode ?? []
	const { code: ticketCollectionAddressCode, details: ticketCollectionDetailAddress } = ticketCollectionAddress ?? {
		code: []
	}
	const [ticketCollectionProvinceCode, ticketCollectionCityCode, ticketCollectionDowntownCode] =
		ticketCollectionAddressCode ?? []
	const { id, channelOutletsId } = options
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

export { fromDataHandler }
