import Views from '@shared/src/views/consult-sku/view'
import { useLocation } from 'react-router-dom'
type Props = {
	id: string
}
export default (props: Props) => {
	const { state } = useLocation()

	return <Views {...state}></Views>
}
