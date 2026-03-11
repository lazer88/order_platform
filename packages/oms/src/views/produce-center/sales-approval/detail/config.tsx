import { getBtnJurisdiction } from "@/utils/common";
import DetailInfo from "./detail-info";
import StockDetail from "./stock-detail";
import Technology from "./technology";
const DETAIL_PERMISSION: Record<number, Record<string, string>> = {
    1: {
        DETAIL: '/produce-center/sales-approval/standard-order/detai-info',
        STOCK: '/produce-center/sales-approval/standard-order/stock-detail',
        TECHNOLOGY: '/produce-center/sales-approval/standard-order/technology',
    },
    2: {
        DETAIL: '/produce-center/sales-approval/nostandard-order/detai-info',
        STOCK: '/produce-center/sales-approval/nostandard-order/stock-detail',
        TECHNOLOGY: '/produce-center/sales-approval/nostandard-order/technology',
    }

}
const getBusTabs = (state: { id: number; orderType: number; }) => {
    if (!state?.orderType) return []

    let tabs = [
        ...(getBtnJurisdiction(DETAIL_PERMISSION?.[state?.orderType].DETAIL)
            ? [
                {
                    label: '详细信息',
                    key: '1',
                    children: <DetailInfo id={state?.id} />
                }
            ]
            : []),
        ...(getBtnJurisdiction(DETAIL_PERMISSION?.[state?.orderType].STOCK)
            ? [
                {
                    label: '库存详情',
                    key: '2',
                    children: <StockDetail id={state?.id} />
                }
            ]
            : []),
        ...(getBtnJurisdiction(DETAIL_PERMISSION?.[state?.orderType].TECHNOLOGY) && state?.orderType == 2
            ? [
                {
                    label: '技术要求',
                    key: '3',
                    children: <Technology id={state?.id} />
                }
            ]
            : []),
    ]
    return tabs
}
export { getBusTabs }