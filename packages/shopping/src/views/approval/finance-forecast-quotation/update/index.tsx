import Index from '@/views/finance/pre-apply/create'
import { useLocation, useNavigate } from 'react-router-dom'
export default (() => {
    const { state: HistoryState } = useLocation()
    return <Index type='edit' id={ HistoryState.businessKey} status={23}/>
})