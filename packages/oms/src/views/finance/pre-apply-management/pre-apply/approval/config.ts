import { getDictInfo } from "@/utils/common";
import { STRUCTURE } from "@/utils/dict.handler";
import { todoTaskType } from "@/views/approval/finance-price-application/view/interface";
import { MenuItemType } from "@shared/deps/antd";
import { dictList } from "../view/config";

const dict: any = await getDictInfo(
    dictList.toString(),
    false,
    STRUCTURE.OBJECT_MAP
)

const menuBtnType: Record<string, MenuItemType> = {
    'default-price': { key: '1', label: '申请单价' },
    'default-standard': { key: '2', label: '基准价' },
}

const menuBtnFillType: Record<string, MenuItemType> = {
    declarationType: { key: '1', label: '申报类型' },
    resourceCategory: { key: '2', label: '资源品类' }
}

const getPreMenuBtnList = (sceneType: number, todoTask: Partial<todoTaskType>, natrue: number) => {
    const todoTaskTags = {
        adjustPrice: todoTask.editableFieldTags?.includes('adjustPrice'),
        applicationUnitPrice: todoTask.visibleFieldTags?.includes('applicationUnitPrice'),
        standardPrice: todoTask.visibleFieldTags?.includes('standardPrice'),
        declarationType: todoTask.editableFieldTags?.includes('declarationType'),
        resourceCategory: todoTask.editableFieldTags?.includes('resourceCategory'),
    }
    const menuBtnAdjust = [
        todoTaskTags.adjustPrice && todoTaskTags.applicationUnitPrice,
        todoTaskTags.adjustPrice && todoTaskTags.standardPrice,
    ]

    const menuBtnFill = [todoTaskTags.declarationType, todoTaskTags.resourceCategory]
    const menuBtnList: MenuItemType[] = []
    const menuBtnFillList: MenuItemType[] = []

    menuBtnAdjust.map((i: boolean | undefined, index: number) => {
        if (i) {
            menuBtnList.push(Object.values(menuBtnType)[index])
        }
    })

    menuBtnFill.map((i: boolean | undefined, index: number) => {
        if (i) {
            menuBtnFillList.push(Object.values(menuBtnFillType)[index])
        }
    })
    return { menuBtnList, menuBtnFillList }
}


export { dict, menuBtnType, menuBtnFillType, getPreMenuBtnList }