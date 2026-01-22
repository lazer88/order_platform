import { MenuItemType } from "@shared/deps/antd"

export const menuBtnType: Record<string, MenuItemType> = {
    'default-price': { key: '1', label: '申请单价' },
    'default-standard': { key: '2', label: '基准价' },
    'classII-purchase': { key: '3', label: '采购价' },
    'classII-producer': { key: '4', label: '出厂价' }
}

export const menuBtnFillType: Record<string, MenuItemType> = {
    declarationType: { key: '1', label: '申报类型' },
    resourceCategory: { key: '2', label: '资源品类' }
}

export enum ModalTypeEnum {
    SELECT = 'SELECT', // 选择确认
    DELETE = 'DELETE', //  删除
    BATCH_DEL = 'BATCH_DEL', //  批量删除
    OPERATE_FAIL = 'OPERATE_FAIL', //  操作失败
    SUBMIT = 'SUBMIT', //  提交确认
    ENABLE = 'ENABLE', //  启用确认
    NOENABLE = 'NOENABLE', //  启用确认
    DISABLE = 'DISABLE', // 禁用确认
    CANCEL = 'CANCEL', //  作废确认
    OPERATE_FAIL_TABLE = 'OPERATE_FAIL_TABLE', // 操作失败
    REMOVE = 'REMOVE', //  取消使用政策
    NEW_BATCH_DEL = 'NEW_BATCH_DEL', // 批量调价
    NEW_OPERATE_FAIL_TABLE = 'NEW_OPERATE_FAIL_TABLE', // 操作失败
    APPLY_EXTENSION = 'APPLY_EXTENSION', // 延期申请
    RESULT = 'RESULT', // 批量操作结果
    CURRENT = 'CURRENT', // 通用提示
    PRICE_CANCEL = 'PRICE_CANCEL' // 价格申请取消使用
}

export const getFileCustomName = (val?: string) => {
    const name = val ?? ''
    const newName = [name.slice(0, name.lastIndexOf('.')), name.slice(name.lastIndexOf('.'))]
    const customName =
        newName[0].length > 12 ? `...${newName[0].slice(newName[0].length - 12)}${newName[1]}` : name ?? ''
    return val ? customName : ''
}

export enum EX_MODE {
    DAYS = '指定天数',
    DATE = '指定日期'
}
