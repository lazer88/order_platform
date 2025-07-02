import { useLocation, useNavigate } from 'react-router-dom'
import Create from '../../common/create'

export default () => {
    const { state }: any = useLocation()
    return <Create type="edit" tabName={state?.tabName || 'device'} consultId={state?.id} status={state?.status}/>
}
