import { getBtnJurisdiction } from "@/utils/common";
import DetailInfo from "./detail-info";
import Technology from "../../sales-approval/detail/technology";
const PRODUCE_PLAN_PERMISSION = {
    DETAIL: '/produce-center/produce-plan/produce-task/detail-info',
    TECHNOLOGY: '/produce-center/produce-plan/produce-task/technology',
}
const getBusTabs = (state: { id: number, orderType: number }) => {
    let tabs = [
        ...(getBtnJurisdiction(PRODUCE_PLAN_PERMISSION.DETAIL)
            ? [
                {
                    label: '详细信息',
                    key: '1',
                    children: <DetailInfo id={state?.id} />
                }
            ]
            : []),
        ...(getBtnJurisdiction(PRODUCE_PLAN_PERMISSION.TECHNOLOGY) && state?.orderType == 2
            ? [
                {
                    label: '技术要求',
                    key: '2',
                    children: <Technology id={state?.id} />
                }
            ]
            : []),
    ]
    return tabs
}
export { getBusTabs }