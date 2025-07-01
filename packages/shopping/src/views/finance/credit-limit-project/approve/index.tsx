import Approval from '../../credit-limit/approval'
import { CREDIT_LIMIT_TYPE } from '../../credit-limit/config'
import CreditLimitApproval from '@/views/approval/finance-credit-limit/view'
export default () => {
	// return <Approval type={CREDIT_LIMIT_TYPE.PROJECT} />
    return <CreditLimitApproval />
}
