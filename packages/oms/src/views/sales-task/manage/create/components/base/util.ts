import { getUserInfoById } from '@/api/sales-task/manage'
import { getState } from '@/store'

const getUserInfo = async () => {
	try {
		const { id = 0 } = getState().counter.user
		const { data } = await getUserInfoById(id)
		return data ?? {}
	} catch {
		return {}
	}
}

export { getUserInfo }
