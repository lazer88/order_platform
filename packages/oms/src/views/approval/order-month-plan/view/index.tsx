
import useLocation from '@/hooks/use-location'
import PlanApprove from './plan/approve'
import AdjustApprove from './adjust/approve'

export default function Index() {
	const { state } = useLocation()
	console.log(state?.processKey, state?.status, 'props')

	return (
		<>
			{(state?.processKey === 'order_month_plan_commercial_receive' ||
				state?.processKey === 'order_month_plan_domestic_receive') && <PlanApprove />}
			{(state?.processKey === 'order_month_plan_adjust_commercial_receive' ||
				state?.processKey === 'order_month_plan_adjust_domestic_receive') && <AdjustApprove />}
		</>
	)
}
