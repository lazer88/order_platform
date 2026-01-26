import Views from '@shared/src/views/consult-sku/approval'
import { useLocation } from 'react-router-dom'
export default () => {
	const { state } = useLocation()
	return <Views {...state} />
}
