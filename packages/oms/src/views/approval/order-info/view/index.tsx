
import useLocation from '@/hooks/use-location'
import Approve from './approve'

export default function Index() {
	const { state } = useLocation()
	return <><Approve /> </>
}
