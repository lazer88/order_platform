import useLocation from '@/hooks/use-location'
import Views from '@shared/src/views/consult-sku/approval'

export default () => {
	const { state } = useLocation()
	return <Views {...state} />
}
