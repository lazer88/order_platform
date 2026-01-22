import Views from '@shared/src/views/consult-sku/see'
import { useLocation } from 'react-router-dom'
type Props = {
	id: string
}
export default (props: Props) => {
	const { state } = useLocation()

	return <Views {...state}></Views>
}
