import { getBtnJurisdiction } from "@/utils/common";
import DetailInfo from "./detail-info";
import LongTerm from "./long-term"
import Technology from "./technology";
import { MainData } from "./interface";
const DETAIL_PERMISSION: Record<number, Record<string, string>> = {
    1: {
        DRAWING_BTN: '/produce-center/customized/technology-develop/drawing-files', //图纸文件
        LONGTERM_BTN: '/produce-center/customized/technology-develop/long-term', // 长线物料
        INFO: '/produce-center/customized/technology-develop/info', // 详情tab
        TECHNOLOGY: '/produce-center/customized/technology-develop/technology', // 技术详情tab
    },
    2: {
        INFO: '/produce-center/customized/materia-buy/info',
        LONGTERM: '/produce-center/customized/materia-buy/long-term',
    }

}
const getBusTabs = (state: { id: number; tabType: number; }, mainData: Partial<MainData> | undefined) => {
    if (!state?.tabType) return []

    let tabs = [
        ...(getBtnJurisdiction(DETAIL_PERMISSION?.[state?.tabType].INFO)
            ? [
                {
                    label: '详细信息',
                    key: '1',
                    children: <DetailInfo id={state?.id} />
                }
            ]
            : []),
        ...(getBtnJurisdiction(DETAIL_PERMISSION?.[state?.tabType].LONGTERM)
            ? [
                {
                    label: '长线物料',
                    key: '2',
                    children: <LongTerm id={state?.id} />
                }
            ]
            : []),
        ...(getBtnJurisdiction(DETAIL_PERMISSION?.[state?.tabType].TECHNOLOGY) && mainData?.orderType == 2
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
const developmentStatusColor: Record<string, string> = {
    139: '#503FA6', //处理中
    17: '#45AF2E', // 已排产
    44: '#F3B617', // 待排产
    198: '#B0AEB9', // 无需处理
}
export { getBusTabs, developmentStatusColor }