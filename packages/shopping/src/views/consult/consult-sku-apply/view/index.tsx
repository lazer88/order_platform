import useLocation from '@/hooks/use-location'
import Views from '@shared/src/views/consult-sku/view'

type Props = {
	id: string
}
export default (props: Props) => {
	const { state } = useLocation()

	return <Views {...state}></Views>
}
