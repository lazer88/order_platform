import { ColumnsType, MenuItemType, Tag, Tooltip } from "@shared/deps/antd"

import { isNumber } from "@shared/deps/lodash"
import { Schema } from "@/components/form-render"
import { approveHighLightColumns, hideLineRender, showHideApplyChangeApproveColumns } from "./config"
import { todoTaskType } from "../../interface"
import { getCol } from "../../../config"
import { lodashToFixed, textAlignEnd } from "./utils"

export const changeTypeColor: Record<number, string> = {
    1: 'processing',
    2: 'orange',
    3: 'error',
}

export const renderSelectKey = (item: any) => `${item?.commodityId ?? ''} + ${item?.commodityCode ?? ''} + ${item?.productionCodeId ?? ''} + ${item.commoditySource ?? ''}`

export const getProperties = (): Schema['properties'] => ({
    commodityModel: {
        title: '商品型号',
        type: 'string',
        widget: 'input',
        span: 6,
        props: {
            placeholder: '请输入商品型号'
        }
    },
    commodityCode: {
        title: '商品编码',
        type: 'string',
        widget: 'input',
        span: 6,
        props: {
            placeholder: '请输入商品编码'
        }
    }
})

export const propertyRender = (text: string, record: any) => {
    let tit = ''
    const list = record.commoditySpecificationList || record.propertyList // 新增的可能是propertyList属性
    if (list?.length > 0) {
        list?.map((i: { name: string; value: string, propertyName?: string, propertyValue?: string }, index: number) => {
            tit += list?.[index + 1]
                ? `${i.propertyName || i.name} : ${i.propertyValue || i.value},`
                : `${i.propertyName || i.name} : ${i.propertyValue || i.value}`
        })
    }
    return list?.length > 0 ? (
        <Tooltip
            styles={{
                root: {
                    minWidth: '300px',
                    maxWidth: '450px'
                },
                body: {
                    color: '#333'
                }
            }}
            placement="topLeft"
            title={
                <div style={{ padding: '12px' }}>
                    <div>{record.displayName}</div>
                    <div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}></div>
                    <div>{tit}</div>
                </div>
            }
            color="#fff"
        >
            {record.displayName?.length > 12
                ? `${record.displayName.slice(0, 12)}...`
                : record.displayName}
        </Tooltip>
    ) : (
        record.displayName || '--'
    )
}

const getNumVal = (num: any) => {
    return isNumber(num) ? Number(num) : 0
}

const getMul = (num1: any, num2: any) => {
    return isNumber(num1) && isNumber(num2) ? Number(num1) * Number(num2) : 0
}

export const getApproveSummary = (list: any[], todoTask: any) => {
    const total: any = {
        originApprovedQuantity: 0,
        alreadyUsedQuantity: 0,
        originApprovedUnitPriceTotal: 0, // 原批复总额
        originExecutorUnitPriceTotal: 0, // 原执行方总额
        originContractUnitPriceTotal: 0, // 原合同总额
        applicationQuantity: 0,
        totalPrice: 0, // 变更总额
        totalAdjustPrice: 0, // 调整总额
        totalAdjustPriceAndPrice: 0, // 调整差额
        totalFixedUnitPrice: 0, // 定价总额
        totalFixedUnitPriceAndPrice: 0, // 定价差额
        changeExecutorTotalAmount: 0, // 变更执行方总额
        changeContractTotalAmount: 0, // 变更合同总额
        approvedQuantity: 0, // 批复数量
        totalApproved: 0, // 批复总额
        totalExecutorUnitPrice: 0, // 变更执行方总额(对应col_27 dataIndex)
        totalContractPrice: 0, // 变更合同总额(对应col_29 dataIndex)


        float_numerator: 0,
        float_denominator: 0,

        adj_base_numerator: 0,
        adj_base_denominator: 0,

        adj_change_numerator: 0,
        adj_change_denominator: 0,

        pricing_base_numerator: 0,
        pricing_base_denominator: 0,

        pricing_change_numerator: 0,
        pricing_change_denominator: 0,
    }

    list.forEach(item => {
        const qty = getNumVal(item.applicationQuantity);
        const approvedQty = getNumVal(item.approvedQuantity);
        const originQty = getNumVal(item.originApprovedQuantity);

        total.originApprovedQuantity += originQty;
        total.alreadyUsedQuantity += getNumVal(item.alreadyUsedQuantity);
        total.originApprovedUnitPriceTotal += getMul(item.originApprovedUnitPrice, item.originApprovedQuantity);
        total.originExecutorUnitPriceTotal += getMul(item.originExecutorUnitPrice, item.originApprovedQuantity);
        total.originContractUnitPriceTotal += getMul(item.originContractUnitPrice, item.originApprovedQuantity);

        total.applicationQuantity += qty;

        const changeTotal = getMul(item.applicationUnitPrice, item.applicationQuantity);
        total.totalPrice += changeTotal;


        const adjTotal = getMul(item.adjustPrice, item.applicationQuantity);
        total.totalAdjustPrice += adjTotal;


        if (item.adjustPrice) {
            const diff = (Number(item.adjustPrice) - Number(item.applicationUnitPrice)) * qty;
            total.totalAdjustPriceAndPrice += diff;
        }


        const price = todoTask?.editableFieldTagsMap['fixedUnitPrice'] ? item.adjustPrice :item.fixedUnitPrice;
        if (price) {
            const diff = (Number(price) - Number(item.applicationUnitPrice)) * qty;
            total.totalFixedUnitPriceAndPrice += diff;
            total.totalFixedUnitPrice += getMul(price, item.applicationQuantity);
        }


        total.totalExecutorUnitPrice += getMul(item.executorUnitPrice, item.applicationQuantity);
        total.totalContractPrice += getMul(item.contractUnitPrice, item.applicationQuantity);


        total.approvedQuantity += approvedQty;
        total.totalApproved += getMul(item.approvedUnitPrice, item.approvedQuantity);


        if (item.standardPrice) {
            const baseTotal = Number(item.standardPrice) * qty;
            total.float_numerator += changeTotal;
            total.float_denominator += baseTotal;
        }

        if (item.adjustPrice && item.standardPrice) {
            const baseTotal = Number(item.standardPrice) * qty;
            total.adj_base_numerator += getMul(item.adjustPrice, item.applicationQuantity);
            total.adj_base_denominator += baseTotal;
        }

        if (item.adjustPrice && item.applicationUnitPrice) {
            total.adj_change_numerator += getMul(item.adjustPrice, item.applicationQuantity);
            total.adj_change_denominator += changeTotal;
        }

        const fixedPrice = todoTask?.editableFieldTagsMap['fixedUnitPrice'] ? item.adjustPrice :item.fixedUnitPrice;
        if (fixedPrice && item.standardPrice) {
            const baseTotal = Number(item.standardPrice) * qty;
            total.pricing_base_numerator += getMul(fixedPrice, item.applicationQuantity);
            total.pricing_base_denominator += baseTotal;
        }

        if (fixedPrice && item.applicationUnitPrice) {
            total.pricing_change_numerator += getMul(fixedPrice, item.applicationQuantity);
            total.pricing_change_denominator += changeTotal;
        }

    });

    const formatPercent = (val: number) => (val * 100).toFixed(2) + '%';


    total.price = total.float_denominator ? formatPercent(total.float_numerator / total.float_denominator - 1) : '--';


    total.adjustPoint = total.adj_base_denominator ? formatPercent(total.adj_base_numerator / total.adj_base_denominator - 1) : '--';

    total.adjustApplicationUnitPrice = total.adj_change_denominator ? formatPercent(total.adj_change_numerator / total.adj_change_denominator - 1) : '--';


    total.fixedPoint = total.pricing_base_denominator ? formatPercent(total.pricing_base_numerator / total.pricing_base_denominator - 1) : '--';

    total.fixedApplicationUnitPrice = total.pricing_change_denominator ? formatPercent(total.pricing_change_numerator / total.pricing_change_denominator - 1) : '--';

    return total;
}

export const notShowDelKey = [
    'applicationQuantity',
    'applicationUnitPrice',
    'price',
    'adjustPrice',
    'adjustDifferenceApplicationUnitPrice',
    'totalAdjustPrice',
    'totalAdjustPriceAndPrice',
    'adjustApplicationUnitPrice',
    'adjustPoint',
    'fixedUnitPrice',
    'totalFixedUnitPrice',
    'totalFixedUnitPriceAndPrice',
    'fixedApplicationUnitPrice',
    'fixedPoint',
    'executorUnitPrice',
    'totalExecutorUnitPrice',
    'contractUnitPrice',
    'totalContractPrice',
    'approvedQuantity',
    'approvedUnitPrice',
    'totalApproved'
]

export const notShowDelKeyMap = notShowDelKey.reduce<Record<string, boolean>>((prev, next) => {
    prev[next] = true
    return prev
}, {})


export const getApproveDataAndTotal = (list: any[], todoTask: any) => {
    const normalList = list.filter(i => i.changeType !== 3);
    const deleteList = list.filter(i => i.changeType === 3);
    const newNormalList = normalList.map((i: any, index: number) => {
        return {
            ...i,
            indexToRender: index + 1, // 修改序号
        }
    })
    const newDeleteList = deleteList.map((i: any, index: number) => {
        // 删除的部分字段需要显示为--
        const newData = {
            ...i,
            indexToRender: index + 1,
        }
        notShowDelKey.forEach((ii) => {
            if (newData[ii]) {
                newData[ii] = undefined
            }
        })
        return newData
    })
    const normalTotal = getApproveSummary(newNormalList, todoTask);
    const deleteTotal = getApproveSummary(newDeleteList, todoTask);

    const normalSummaryRow = {
        ...normalTotal,
        indexToRender: '合计',
        changeType: null,
        key: 'normal_summary',
        isSummary: true
    };

    const deleteSummaryRow = {
        ...deleteTotal,
        indexToRender: '合计',
        changeType: null,
        key: 'delete_summary',
        isSummary: true
    };

    return [
        ...newNormalList,
        ...(newNormalList.length > 0 ? [normalSummaryRow] : []),
        ...newDeleteList,
        ...(newDeleteList.length > 0 ? [deleteSummaryRow] : [])
    ];
}

// 删除的部分render需要替换为--
const checkChangeTypeToShowNull = (data: any, record: any, render: any) => {
    if (record.changeType === 3) {
        return '--'
    } else {
        return render?.(data, record)
    }
}

export const commodityListColumnsForApprove: (param: any) => ColumnsType<any> = (params) => {
    const { dict, todoTask, setCheckState, sceneType, hasExecutorUnitPrice, approvalPass, toNavigate } = params
    const col = getCol({
        dict,
        todoTask,
        setCheckState,
        toNavigate
    })

    const visibleFieldTagsMap = todoTask?.visibleFieldTagsMap || {}
    const status = {
        typeAll: true,
        type_1: sceneType === 1,
        approvalPass, // 变更单【已审批通过】
        showFlagB: hasExecutorUnitPrice,
    }
    const columns = [
        {
            ...col.col_1,
        },
        {
            title: '变更类型',
            dataIndex: 'changeType',
            width: 180,
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''
                return text && text !== 4 ? <Tag
                    color={changeTypeColor[text] ?? ''}
                >
                    {dict?.finance_price_application_change_apply_change_type?.[text?.toString()] ?? '--'}
                </Tag> : '--'
            }
        },
        ...(status.typeAll ? [col.col_32, col.col_33] : []),
        ...(status.type_1 ? [col.col_3] : []), // 关联咨询单
        // 商品型号/编码/规格/生产用编码/单位/是否标品/是否定制/询价单号
        ...(status.typeAll ? [col.col_5, col.col_6, {
            ...col.col_7, // 规格
            render: propertyRender
        }, col.col_8, col.col_9, col.col_10, col.col_11, col.col_12, {
            title: '原批复数量',
            dataIndex: 'originApprovedQuantity',
            width: 180,
            render: (_: number) => _ || '--'
        },
        {
            title: '已使用数量',
            dataIndex: 'alreadyUsedQuantity',
            width: 180,
            render: (_: number) => _ || '--'
        },
        {
            title: '原批复单价(元)',
            dataIndex: 'originApprovedUnitPrice',
            width: 180,
            render: (_: number) => _ || '--'
        },
        {
            title: '原批复总额(元)',
            dataIndex: 'originApprovedUnitPriceTotal',
            width: 180,
            render: (_: number, record: any) => record.originApprovedQuantity ? lodashToFixed(record.originApprovedUnitPrice * record.originApprovedQuantity) : '--'
        },] : []),
        ...hasExecutorUnitPrice && sceneType == 1 ? [{
            title: '原执行方单价(元)',
            dataIndex: 'originExecutorUnitPrice',
            width: 180,
            render: (_: number) => _ || '--'
        },
        {
            title: '原执行方总额(元)',
            dataIndex: 'originExecutorUnitPriceTotal',
            width: 180,
            render: (_: number, record: any) => record.originApprovedQuantity ? lodashToFixed(record.originExecutorUnitPrice * record.originApprovedQuantity) : '--'
        }] : [],
        ...sceneType === 1 ? [{
            title: '原合同单价(元)',
            dataIndex: 'originContractUnitPrice',
            width: 180,
            render: (_: number) => _ || '--'
        },
        {
            title: '原合同总额(元)',
            dataIndex: 'originContractUnitPriceTotal',
            width: 180,
            render: (_: number, record: any) => record.originContractUnitPrice ? lodashToFixed(record.originContractUnitPrice * record.originApprovedQuantity) : '--'
        }] : [],
        ...(status.typeAll ? [
            {
                ...col.col_20,
                title: '变更数量',
            }, // 申请数量 => 变更数量
            {
                ...col.col_21,
                title: '变更单价(元)',
            }, // 单价 => 变更单价
            {
                ...col.col_22,
                title: '变更总额(元)',
            }, // 总额 => 变更总额
            col.col_23, // 浮动点位-基准价
            col.col_34, // 调整单价
            {
                ...col.col_35,
                title: '调整差价(元)(相比变更单价)',
                render: (data: any, record: any) => {
                    return checkChangeTypeToShowNull(data, record, col.col_35.render)
                }
            }, // 调整差价-申请单价 =》 变更单价
            col.col_36, // 调整总额
            {
                ...col.col_37,
                title: '调整差额(元)(相比变更总额)',
                render: (data: any, record: any) => {
                    return checkChangeTypeToShowNull(data, record, col.col_37.render)
                }
            }, // 调整差额-申请总额 =》 变更总额
            {
                ...col.col_38,
                title: '调整点位(基于变更单价)',
                render: (data: any, record: any) => {
                    return checkChangeTypeToShowNull(data, record, col.col_38.render)
                }
            }, // 调整点位-申请单价 =》 变更单价
            col.col_39, // 调整点位-基准价
            col.col_40, // 定价单价
            {
                ...col.col_41,
                dataIndex: 'adjustDifferenceApplicationUnitPrice2',
                title: '定价差价(元)(相比变更单价)',
                render: (data: any, record: any) => {
                    return checkChangeTypeToShowNull(data, record, col.col_41.render)
                }
            }, // 定价差价-申请单价 =》 变更单价
            col.col_42, // 定价总额
            {
                ...col.col_43,
                title: '定价差额(元)(相比变更总额)',
                render: (data: any, record: any) => {
                    return checkChangeTypeToShowNull(data, record, col.col_43.render)
                }
            }, // 定价差额-申请总额 =》 变更总额
            {
                ...col.col_44,
                title: '定价点位(基于变更单价)',
                render: (data: any, record: any) => {
                    return checkChangeTypeToShowNull(data, record, col.col_44.render)
                }
            }, // 定价点位-申请单价 =》 变更单价
            col.col_45, // 定价点位-基准价
            // 批复数量/单价/总额
            ...(status.typeAll && status.approvalPass ? [col.col_13, col.col_14, col.col_15] : []),
        ] : []),
        // 执行方单价/总额 =》 变更执行方单价，变更执行方总额
        ...(status.type_1 && status.showFlagB ? [{
            ...col.col_26,
            title: '变更执行方单价(元)'
        }, {
            ...col.col_27,
            title: '变更执行方总额(元)',
        }] : []),
        // 合同单价/总额 =》 变更合同单价 ， 变更合同总额
        ...(status.type_1 ? [{
            ...col.col_28,
            title: '变更合同单价(元)',
        }, {
            ...col.col_29,
            title: '变更合同总额(元)',
        }] : []),
        // 相近机型/编码
        ...(status.typeAll ? [col.col_30, col.col_31] : []),
    ] as any

    return columns.map((col: any) => {
        const originalRender = col.render;
        let showCol = true
        if (col.dataIndex && showHideApplyChangeApproveColumns[col.dataIndex]) {
            let keys = []
            if (typeof showHideApplyChangeApproveColumns[col.dataIndex] === 'boolean') {
                keys = [col.dataIndex]
            } else {
                keys = showHideApplyChangeApproveColumns[col.dataIndex] as string[]
            }
            showCol = keys.every((key: string) => visibleFieldTagsMap[key])
        }
        return {
            ...col,
            showCol,
            render: (text: any, record: any, index: number) => {
                if (record.isSummary) {
                    if (record.indexToRender === '合计' && col.title === '序号') {
                        return '合计';
                    }
                    if (col.dataIndex) {
                        const val = record[col.dataIndex];
                        if (val !== undefined && val !== null) {
                            if (typeof val === 'number') {
                                if (col.title?.toString().includes('(元)')) {
                                    return val !== 0 ? lodashToFixed(val) : '--';
                                }
                                if (col.title?.toString().includes('数量')) {
                                    return val !== 0 ? val : '--';
                                }
                                return val !== 0 ? val : '--';
                            }
                            return val;
                        }
                    }
                    return '';
                }
                const renderDom = originalRender ? originalRender(text, record, index) : text
                // 变更申请相关字段，需要高亮显示
                if (approveHighLightColumns[col.dataIndex] && [1, 2].includes(record.changeType)) {
                    let showHideLine = false
                    // 新增
                    if (record.changeType === 1) {
                        showHideLine = true
                    }
                    // 更改且为函数的情况，否则不高亮
                    if (record.changeType === 2 && typeof approveHighLightColumns[col.dataIndex] === 'function') {
                        showHideLine = (approveHighLightColumns[col.dataIndex] as Function)?.(record)
                    }
                    return hideLineRender(showHideLine, renderDom);
                }
                return renderDom;
            }
        }
    }).filter((col: any) => col.showCol) // 过滤掉部分没有查看权限字段
}

export const menuBtnType: Record<string, MenuItemType> = {
    'default-price': { key: '1', label: '申请单价' },
    'default-standard': { key: '2', label: '基准价' },
}

export const menuBtnFillType: Record<string, MenuItemType> = {
    declarationType: { key: '1', label: '申报类型' },
    resourceCategory: { key: '2', label: '资源品类' }
}

export const getPreMenuBtnList = (sceneType: number, todoTask: todoTaskType, natrue: number) => {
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