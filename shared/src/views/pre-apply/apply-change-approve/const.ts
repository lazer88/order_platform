import { getDictDetails } from "@/utils/common"
import { ObjectMapStructure } from '@/utils/dict.handler'
import { Schema } from '@/components/form-render'
import dayjs from "dayjs"
import { getApplyInfoForChangeApplyForApproval, getAssociatedProjectsForChangeApplyForApproval, getChangeApplyItemByApplyIdForApproval, getRegionScopeForChangeApplyForApproval, getSummaryInfoForChangeApplyForApproval } from "@/api/finance/apply-change-approve"

const dict = await getDictDetails(`
    finance_forecast_quotation_scene_type,finance_forecast_quotation_region_scope_config,commodity_product_line_value,finance_price_application_contract_option,finance_forecast_quotation_applicant_type,finance_forecast_quotation_status,oppty_participation_mode,commodity_attribute,finance_price_application_change_apply_change_type,finance_price_application_declaration_type,finance_price_application_resource_category,oppty_project_type,contract_type,contract_terms_type,contract_price_type,contract_payment_collection_condition,contract_performance_clause_settlement_method,oppty_cross_regional_approval_result,finance_forecast_quotation_declaration_type,
    finance_forecast_quotation_resource_category
    `, false, ObjectMapStructure)

const detailsInfo = [
    { name: '价格编号', value: 'priceCode', type: 0 },
    { name: '所属人', value: 'ownerName', type: 1 },
    { name: '所属组织', value: 'ownerOrgName', type: 2 },
    { name: '申请方', value: 'applicantName', type: 2 },
    { name: '受理方', value: 'receiverCompanyName', type: 2 },
    { name: '产品线', value: 'productLineValue', type: 3, render: (record: any) => dict.commodity_product_line_value?.[record?.productLineValue] ?? '--' },
    { name: '开始时间', value: 'startTime', type: 4, render: (record: any) => record?.startTime ? dayjs(record?.startTime).format('YYYY-MM-DD') : '--' },
    { name: '结束时间', value: 'endTime', type: 4, render: (record: any) => record?.endTime ? dayjs(record?.endTime).format('YYYY-MM-DD') : '--' },
]

const changeApplySchema = (isView: boolean): Schema => ({
    type: 'object',
    column: 1,
    displayType: 'row',
    labelWidth: 120,
    colon: true,
    properties: {
        applicantName: {
            title: '申请人',
            type: 'string',
            readOnly: true,
            span: 12,
        },
        applicationTime: {
            title: '申请时间',
            type: 'string',
            readOnly: true,
            span: 12,
        },
        changeDescription: {
            title: '变更说明',
            type: 'string',
            required: true,
            widget: 'textArea',
            // column: 2,
            span: 24,
            readOnly: isView,
            props: {
                placeholder: '请输入变更说明 (800字符内)',
                maxLength: 800,
                showCount: true,

                rows: 4
            }
        }
    }
})

export const getStatusColor = (status: number) => {
    const obj: { [key: number]: string } = {
        21: '#F3B617', // 待提交
        22: '#503FA6', // 审批中
        23: '#F03C3C', // 已驳回
        24: '#45AF2E', // 已通过
        33: '#B0AEB9', // 已失效
        39: '#B0AEB9', // 已作废
        67: '#F3B617', // 待启用
        68: '#B0AEB9', // 已禁用
        70: '#45AF2E', // 生效中
        73: '#B0AEB9', // 已取消
        95: '#45AF2E', // 已启用
    }
    return obj[status]
}

enum ApplyChangeType {
    Change = 'change',
    Approve = 'approve',
    // View = 'view',
}

const applyChangeApiMap = {
    brief: {
        [ApplyChangeType.Approve]: getSummaryInfoForChangeApplyForApproval,
    },
    priceList: {
        [ApplyChangeType.Approve]: getChangeApplyItemByApplyIdForApproval,
    },
    excutionArea: {
        [ApplyChangeType.Approve]: getRegionScopeForChangeApplyForApproval,
    },
    applyInfo: {
        [ApplyChangeType.Approve]: getApplyInfoForChangeApplyForApproval,
    },
    projectInfo: {
        [ApplyChangeType.Approve]: getAssociatedProjectsForChangeApplyForApproval,
    }
}

// 需要检测字段
const requiredFormCheckKey: Record<string, Function> = {
    declarationType: (record: any) => {
        if (!record?.declarationType) {
            return false
        }
        return true
    },
    resourceCategory: (record: any) => {
        if (Number(record?.declarationType) === 4 && !record?.resourceCategory) {
            return false
        }
        return true
    },
    adjustPrice: (record: any) => {
        if (!record?.adjustPrice) {
            return false
        }
        return true
    },
}

const checkApplyChangeFormFn = (todoTask: any, priceList: any[]) => {
    const checkKeys = Object.keys(requiredFormCheckKey)
    const editKeysCheckMap = checkKeys.reduce<Record<string, Function>>((prev, cur) => {
        if (todoTask?.editableFieldTagsMap?.[cur]) {
            prev[cur] = requiredFormCheckKey[cur]
        }
        return prev
    }, {})

    const checkSuccess = priceList.every((i: any) => {
        // 删除不需要校验
        if (i.changeType === 3) {
            return true
        }
        // 校验其他字段
        return Object.keys(editKeysCheckMap).every((key) => editKeysCheckMap[key](i))
    })
    return checkSuccess
}

export {
    dict,
    detailsInfo,
    changeApplySchema,
    ApplyChangeType,
    applyChangeApiMap,
    checkApplyChangeFormFn
}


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
