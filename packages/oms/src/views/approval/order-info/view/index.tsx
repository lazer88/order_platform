import { useLocation } from 'react-router-dom'
import Approve from './approve'

export default function Index() {
	const { state } = useLocation()
	return <><Approve /> </>
}
