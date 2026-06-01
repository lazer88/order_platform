import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import Index from '@/views/finance/pre-apply/create'

export default (() => {
    const { state: HistoryState } = useLocation()
    return <Index type='edit' id={ HistoryState.businessKey} status={23}/>
})