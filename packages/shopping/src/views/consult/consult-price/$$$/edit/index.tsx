
import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import Create from '../../common/create'

export default () => {
    const { state }: any = useLocation()
    return <Create type="edit" tabName={state?.tabName || 'device'} consultId={state?.id} status={state?.status}/>
}
