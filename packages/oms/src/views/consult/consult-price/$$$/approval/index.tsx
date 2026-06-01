
import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import Approval from '../../common/approval'

export default () => {
    const { state }: any = useLocation()
    return <Approval tabName={state?.tabName || 'device'} />
}
