
import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import View from '../../common/view'

export default () => {
    const { state }: any = useLocation()
    return <View tabName={state?.tabName || 'device'} />
}
