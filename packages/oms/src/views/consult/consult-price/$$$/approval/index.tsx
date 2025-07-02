import { useLocation, useNavigate } from 'react-router-dom'
import Approval from '../../common/approval'

export default () => {
    const { state }: any = useLocation()
    return <Approval tabName={state?.tabName || 'device'} />
}
