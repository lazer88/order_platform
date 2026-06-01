import { useLocation as useRouterLocation, Location } from 'react-router-dom'
import { stripPath } from '@/const'

const useLocation = <T extends Location = Location>() => {
	const location = useRouterLocation()
	return {
		...location,
		pathname: stripPath(location.pathname)
	} as T
}

export default useLocation
