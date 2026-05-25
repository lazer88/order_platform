import { useLocalStorageState } from 'ahooks'
import { useEffect } from 'react'
import { guid } from '../config'

export const useDeviceKey = (storageKey: string) => {
	const [deviceKey, setDeviceKey] = useLocalStorageState<string>(storageKey)

	useEffect(() => {
		if (!deviceKey) {
			setDeviceKey(guid())
		}
	}, [deviceKey, setDeviceKey])

	return { deviceKey, setDeviceKey }
}
