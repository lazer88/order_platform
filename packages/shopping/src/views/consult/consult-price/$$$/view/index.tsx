import { useLocation, useNavigate } from 'react-router-dom'
import View from '../../common/view'

export default () => {
    const { state }: any = useLocation()
    return <View tabName={state?.tabName || 'device'} />
}
