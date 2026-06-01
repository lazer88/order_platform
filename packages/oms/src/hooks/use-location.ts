import { useLocation as useRouterLocation, Location } from 'react-router-dom'
import { stripAdminPath } from '@/const'

const useLocation = <T extends Location = Location>() => {
	const location = useRouterLocation()
	return {
		...location,
		pathname: stripAdminPath(location.pathname)
	} as T
}

export default useLocation
