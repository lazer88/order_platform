import { useLocation, useNavigate } from 'react-router-dom'
import Create from '../../common/create'

const Index: React.FC = () => {
    const { state }: any = useLocation()
    return <Create type="create" tabName={state?.tabName ??'device'} />
}
export default Index