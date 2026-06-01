
import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import Create from '../../common/create'

const Index: React.FC = () => {
    const { state }: any = useLocation()
    return <Create type="create" tabName={state?.tabName ??'device'} />
}
export default Index