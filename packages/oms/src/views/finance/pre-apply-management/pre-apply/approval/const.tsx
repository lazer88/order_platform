import { Table, Tooltip } from "antd"
import { getStatusColor, totalNumList } from "../view/config"
import { PriceListProps, PriceListType } from "../view/interface"
import modules from './const.module.scss'
import { ColumnsProps, PreApplyListType } from "./interface"
import { getCol } from "../view/const"
import { isNumber } from "lodash"
import { lodashToFixed } from "@/views/finance/price-apply/components/const"
import { todoTaskType } from "@/views/approval/finance-price-application/view/interface"
import { round } from "@shared/deps/lodash"


const fieldTags = [
    'validityDuration', // 有效期
    'isCompanySpecialApproval', // 是否特批
    'declarationType', // 申报类型
    'resourceCategory', // 资源品类
    'applicationUnitPrice', // 申请单价
    'standardPrice', // 基准价
    'adjustPrice', // 调整单价
    'adjustRecord', // 调整记录
    'fixedUnitPrice', // 定价单价
    'approvedUnitPrice', // 批复单价
    'executorUnitPrice', // 执行单价
    'contractUnitPrice', // 合同单价
    'similarModel', // 相近机型型号
    'similarCode', // 相近机型编码
    'contractOption', // 合同信息
    'modificationLog', // 修改记录
]

export const todoTaskTest = {
    editableFieldTags: fieldTags,
    visibleFieldTags: fieldTags,
    taskId: '123',
}

export const getTabColumns = ({
    dict,
    detail,
    todoTask,
    toNavigate,
}: PriceListProps) => {

    const col = getCol({
        dict,
        todoTask,
        toNavigate,
    })
    // 1.渠道公司申报 2.总部经营部门申报 3.总部战略项目申报
    const status = {
        type_1: [1].includes(detail?.sceneType),
        type_3: [3].includes(detail?.sceneType),
        type_13: [1, 3].includes(detail?.sceneType),
        typeAll: [1, 2, 3].includes(detail?.sceneType),
        approvalPass: detail?.isApprovalPass === 1,
        showFlagA: detail?.showFlagA, // 提货方!=受理方条件
        // (场景类型=渠道公司申报 &&【关联项目的执行单位=申请方的下级渠道网点】) || (场景类型=总部战略项目申报 &&【执行方 != 提货方】&&【执行方来源 != 客户(即直签工程商)】)条件
        showFlagB: detail?.showFlagB,
    }
    // const status = {
    //     type_1: true,
    //     type_3: true,
    //     type_13: true,
    //     typeAll: true,
    //     approvalPass: true,
    //     showFlagA: true,
    //     showFlagB: true,
    // }
    return [
        col.col_1, // 序号
        // 申报类型
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('declarationType') ? [col.col_32] : []),
        // /资源品类
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('resourceCategory') ? [col.col_33] : []),
        ...(status.type_1 ? [col.col_3] : []), // 关联咨询单
        ...(status.type_3 ? [col.col_4] : []), // 关联报价单
        // 商品型号/编码/规格/生产用编码/单位/是否标品/是否定制/询价单号
        ...(status.typeAll ? [col.col_5, col.col_6, col.col_7, col.col_8, col.col_9, col.col_10, col.col_11, col.col_12] : []),
        // 批复数量
        ...(status.typeAll && status.approvalPass ? [col.col_13] : []),
        // 批复单价/批复总额
        ...(status.typeAll && status.approvalPass && todoTask?.visibleFieldTags?.includes('approvedUnitPrice') ? [col.col_14, col.col_15] : []),
        // 申请数量
        ...(status.typeAll ? [col.col_20] : []),
        // 申请单价/申请总额
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('applicationUnitPrice') ? [col.col_21, col.col_22] : []),
        // 浮动点位-基准价
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('applicationUnitPrice') && todoTask?.visibleFieldTags?.includes('standardPrice') ? [col.col_23] : []),
        // 调整单价 
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('adjustPrice') ? [col.col_34] : []),
        // 调整差价-申请单价
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('adjustPrice') && todoTask?.visibleFieldTags?.includes('applicationUnitPrice') ? [col.col_35] : []),
        // 调整总额
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('adjustPrice') ? [col.col_36] : []),
        // 调整差额-申请总额 // 调整点位-申请单价
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('adjustPrice') && todoTask?.visibleFieldTags?.includes('applicationUnitPrice') ? [col.col_37, col.col_38] : []),
        // 调整点位-基准价
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('adjustPrice') && todoTask?.visibleFieldTags?.includes('standardPrice') ? [col.col_39] : []),
        // 定价单价
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('fixedUnitPrice') ? [col.col_40] : []),
        // 定价差价-申请单价
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('fixedUnitPrice') && todoTask?.visibleFieldTags?.includes('applicationUnitPrice') ? [col.col_41] : []),
        // 定价总额
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('fixedUnitPrice') ? [col.col_42] : []),
        // 定价差额-申请总额
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('fixedUnitPrice') && todoTask?.visibleFieldTags?.includes('applicationUnitPrice') ? [col.col_43, col.col_44,] : []),
        // 定价点位-基准价
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('fixedUnitPrice') && todoTask?.visibleFieldTags?.includes('standardPrice') ? [col.col_45] : []),
        // 执行方单价/总额
        ...(status.type_13 && status.showFlagB && todoTask?.visibleFieldTags?.includes('executorUnitPrice') ? [col.col_26, col.col_27] : []),
        // 合同单价/总额
        ...(status.type_1 && todoTask?.visibleFieldTags?.includes('contractUnitPrice') ? [col.col_28, col.col_29] : []),
        // 相近机型
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('similarModel') ? [col.col_30] : []),
        // 相近编码
        ...(status.typeAll && todoTask?.visibleFieldTags?.includes('similarCode') ? [col.col_31] : []),
    ] as any
}

const getNumToString = (show: boolean, price: number, twoPrice: number) => {
    const val = show ? `${lodashToFixed((price / twoPrice - 1) * 100)}%` : '--'
    return val
}

const grossMarginTitle: Record<string, { [key: string]: string }> = {
    totalPrice: { label: '申请', value: 'to_grossMarginPrice' },
    totalExecutorUnitPrice: { label: '执行方', value: 'to_grossMarginExecutorUnitPrice' },
    totalAdjustPrice: { label: '调整后', value: 'to_grossMarginAdjustPrice' },
    totalApproved: { label: '批复', value: 'to_grossMarginApproved' }
}

export const calculateSummary = (currentData: PreApplyListType[], todoTask: todoTaskType,) => {
    const total: { [key: string]: any } = {
        to_approvedQuantity: 0, // 批复数量
        to_totalApproved: 0, // 批复总额
        to_totalApprovedConsignorUnitPrice: 0, // 批复提货方总额
        to_usedQty: 0, // 已用数量
        to_usedQtys: 0, // 可用数量
        to_applicationQuantity: 0, // 申请数量
        to_totalPrice: 0, // 申请总额

        to_price: 0, // 浮动点位(基准价)
        to_totalPrice_stand: 0, // 申请总额之和
        to_applicationQuantity_stand: 0, // 基准价*申请数量

        to_totalAdjustPrice: 0, // 调整总额
        to_totalAdjustPriceAndPrice: 0, // 调整差额(元)(相比申请总额)

        to_adjustApplicationUnitPrice: 0, // 调整点位(基于申请单价)
        to_totalQuantityAndPrice: 0, // 有调整单价 申请数量 * 申请单价

        to_adjustPoint: 0, // 调整点位
        to_totalAdjustPriceStand: 0, // 有调整单价和基准价 申请数量 * 调整单价
        to_adjustStand: 0, // 有调整单价和基准价 申请数量 * 基准价

        to_totalFixedUnitPrice: 0, //  定价总额
        to_totalFixedUnitPriceAndPrice: 0, // 定价差额(元)(相比申请总额)

        to_fixedApplicationUnitPrice: 0, // 定价点位(基于申请单价)
        to_totalFixedAndPrice: 0, // 有定价单价 申请数量 * 申请单价

        to_fixedPoint: 0, // 定价点位(基于基准价)
        to_totalfixedPriceStand: 0, // 有定价单价和基准价 申请数量 * 定价单价
        to_fixedStand: 0, // 有定价单价和基准价 申请数量 * 基准价

        to_totalConsignorUnitPrice: 0, // 提货方总额
        to_totalExecutorUnitPrice: 0, // 执行方总额
        to_totalContractPrice: 0, // 合同总额

        // 毛利率
        to_grossMarginPrice: 0, // 申请毛利率
        to_grossMarginExecutorUnitPrice: 0, // 执行方毛利率
        to_grossMarginAdjustPrice: 0, // 调整后毛利率
        to_grossMarginApproved: 0, // 批复毛利率

        show_approvedQuantity: false, // 展示批复数量
        show_applicationQuantity: false, // 展示申请数量

    }
    let showExecutorUnitPrice = false
    const getSummaryList = async (list: PreApplyListType[]) => {
        list?.forEach((item: PreApplyListType, index: number) => {
            item.executorUnitPrice && item.executorUnitPrice > 0 ? (showExecutorUnitPrice = true) : null
            // const item = { ...rowSelect[index], ...e }
            const num = {
                approvedQuantity: Number(item?.approvedQuantity ?? ''), // 批复数量
                totalApproved: Number(item?.approvedUnitPrice ?? '') * Number(item?.approvedQuantity ?? ''), // 批复总额
                usedQuantity: Number(item?.usedQuantity ?? ''), // 已用数量
                applicationQuantity: Number(item?.applicationQuantity ?? ''), // 申请数量
                applicationUnitPrice: Number(item?.applicationUnitPrice ?? ''), // 申请单价
                standardPrice: Number(item?.standardPrice ?? ''), // 基准价
                adjustPrice: Number(item?.adjustPrice ?? ''), // 调整单价
                fixedUnitPrice: Number(item?.fixedUnitPrice ?? ''), // 定价单价
                consignorUnitPrice: Number(item?.consignorUnitPrice ?? ''), // 提货方单价
                executorUnitPrice: Number(item?.executorUnitPrice ?? ''), // 执行方单价
                contractUnitPrice: Number(item?.contractUnitPrice ?? ''), //  合同单价
                approvedConsignorUnitPrice: Number(item?.approvedConsignorUnitPrice ?? ''), // 批复提货方单价

            }
            total.to_approvedQuantity += num.approvedQuantity
            total.to_totalApproved += num.totalApproved
            total.to_applicationQuantity += num.applicationQuantity
            total.to_totalApprovedConsignorUnitPrice += num.approvedConsignorUnitPrice * num.approvedQuantity
            total.to_usedQty += num.usedQuantity
            total.to_usedQtys += num.approvedQuantity > 0 ? num.approvedQuantity - num.usedQuantity : 0
            total.to_totalPrice += num.applicationUnitPrice * num.applicationQuantity
            total.to_totalPrice_stand += num.standardPrice > 0 ? num.applicationUnitPrice * num.applicationQuantity : 0
            total.to_applicationQuantity_stand += num?.standardPrice > 0 ? num.applicationQuantity * num.standardPrice : 0
            total.to_totalAdjustPrice += num.applicationQuantity * num.adjustPrice
            total.to_totalQuantityAndPrice += num.adjustPrice > 0 ? num.applicationQuantity * num.applicationUnitPrice : 0
            total.to_totalAdjustPriceStand += num.standardPrice > 0 ? num.applicationQuantity * num.adjustPrice : 0
            total.to_adjustStand += num.standardPrice > 0 ? num.applicationQuantity * num.standardPrice : 0
            total.to_totalFixedUnitPrice += num.applicationQuantity * num.fixedUnitPrice
            total.to_totalFixedAndPrice += num.fixedUnitPrice > 0 ? num.applicationQuantity * num.applicationUnitPrice : 0
            total.to_totalfixedPriceStand += num.standardPrice > 0 ? num.applicationQuantity * num.fixedUnitPrice : 0
            total.to_fixedStand += num.standardPrice > 0 ? num.applicationQuantity * num.standardPrice : 0
            total.to_totalConsignorUnitPrice += num.consignorUnitPrice * num.applicationQuantity
            total.to_totalExecutorUnitPrice += num.executorUnitPrice * num.applicationQuantity
            total.to_totalContractPrice += num.contractUnitPrice * num.applicationQuantity

            total.show_approvedQuantity = isNumber(item.approvedQuantity) ? true : false
            total.show_applicationQuantity = isNumber(item.applicationQuantity) ? true : false
        })

    }
    getSummaryList(currentData as any)
    total.to_approvedQuantity = `${total.to_approvedQuantity > 0 ? total.to_approvedQuantity : '--'}`
    total.to_applicationQuantity = `${total.to_applicationQuantity > 0 ? total.to_applicationQuantity : '--'}`
    total.to_price = getNumToString(
        total.to_totalPrice_stand > 0 && total.to_applicationQuantity_stand > 0,
        total.to_totalPrice_stand,
        total.to_applicationQuantity_stand
    )
    const totalAdjustAndPrice = Number(total.to_totalAdjustPrice) > 0 ? Number(total.to_totalAdjustPrice) - Number(total.to_totalPrice) : 0
    total.to_totalAdjustPriceAndPrice = totalAdjustAndPrice !== 0 ? `${totalAdjustAndPrice > 0 ? '+' : ''}${lodashToFixed(totalAdjustAndPrice)}` : '--'
    total.to_adjustApplicationUnitPrice = getNumToString(
        total.to_totalAdjustPrice && total.to_totalQuantityAndPrice,
        total.to_totalAdjustPrice,
        total.to_totalQuantityAndPrice
    )
    total.to_adjustPoint = getNumToString(
        total.to_totalAdjustPriceStand && total.to_adjustStand,
        total.to_totalAdjustPriceStand,
        total.to_adjustStand
    )
    total.to_totalFixedUnitPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
        ? total.to_totalAdjustPrice
        : total.to_totalFixedUnitPrice
    const totalFixedUnitAndPrice =
        Number(total.to_totalFixedUnitPrice) > 0
            ? Number(total.to_totalFixedUnitPrice) - Number(total.to_totalPrice)
            : 0
    total.to_totalFixedUnitPriceAndPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
        ? total.to_totalAdjustPriceAndPrice
        : totalFixedUnitAndPrice !== 0
            ? `${totalFixedUnitAndPrice > 0 ? '+' : ''}${lodashToFixed(totalFixedUnitAndPrice)}`
            : '--'
    total.to_fixedApplicationUnitPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
        ? total.to_adjustApplicationUnitPrice
        : getNumToString(
            total.to_totalFixedUnitPrice && total.to_totalFixedAndPrice,
            total.to_totalFixedUnitPrice,
            total.to_totalFixedAndPrice
        )
    total.to_fixedPoint = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
        ? total.to_adjustPoint
        : getNumToString(
            total.to_totalfixedPriceStand && total.to_fixedStand,
            total.to_totalfixedPriceStand,
            total.to_fixedStand
        )
    // 毛利率
    total.to_grossMarginPrice = getNumToString(
        !!total.to_totalPrice && showExecutorUnitPrice ? !!total.to_totalExecutorUnitPrice : !!total.to_totalContractPrice,
        total.to_totalPrice,
        showExecutorUnitPrice ? total.to_totalExecutorUnitPrice : total.to_totalContractPrice
    )

    total.to_grossMarginExecutorUnitPrice = getNumToString(
        total.to_totalExecutorUnitPrice && total.to_totalContractPrice,
        total.to_totalExecutorUnitPrice,
        total.to_totalContractPrice
    )

    total.to_grossMarginAdjustPrice = getNumToString(
        !!total.to_totalAdjustPrice && showExecutorUnitPrice ? !!total.to_totalExecutorUnitPrice : !!total.to_totalContractPrice,
        total.to_totalAdjustPrice,
        showExecutorUnitPrice ? total.to_totalExecutorUnitPrice : total.to_totalContractPrice
    )

    total.to_grossMarginApproved = getNumToString(
        !!total.to_totalApproved && showExecutorUnitPrice ? !!total.to_totalExecutorUnitPrice : !!total.to_totalContractPrice,
        total.to_totalApproved,
        showExecutorUnitPrice ? total.to_totalExecutorUnitPrice : total.to_totalContractPrice
    )

    total.to_approvedQuantity = total.show_approvedQuantity ? total.to_approvedQuantity : '--'
    total.to_applicationQuantity = total.show_applicationQuantity ? total.to_applicationQuantity : '--'

    return total
}

const getNumtoString = (num: any, type: 'number' | 'price') => {
    if (Number(num) > 0) return type === 'number' ? num : round(num, 2).toFixed(2)
    if (isNumber(num)) return '--'
    return num ?? '--'
}

export const getSummary = (props: any) => {
    const { columns, todoTask, currentData, state, detail } = props
    // const todoTask = todoTaskTest
    // const detail = { ...sd, sceneType: 1 }
    const keyList: any = []
    const KeyDataIndex: Record<string, string> = {}
    columns?.map((i: any, index: number) => {
        // 特殊需要span为2的dataIndex
        const specialDataIndexes = [
            'totalPrice',
            'totalExecutorUnitPrice',
            'totalAdjustPrice',
            'totalApproved'
        ];
        // 初始化span为1
        let span = 1;
        // 如果当前列是特殊列，设置span为0
        if (specialDataIndexes.includes(i.dataIndex)) {
            span = 0;

            // 如果不是第一列，将前一个列的span设置为2
            if (index > 0) {
                const prevColumn = columns[index - 1];
                KeyDataIndex[prevColumn.dataIndex] = i.dataIndex;
                keyList[index - 1] = { ...prevColumn, val: prevColumn.total ? prevColumn.dataIndex : '', span: 2 };
            }
        }
        keyList.push({ ...i, val: i.total ? i.dataIndex : '', span: span });
    })

    //选择框位置-- 调整单价/申报类型/资源品类
    if (todoTask?.taskId && (todoTask?.editableFieldTags?.includes('adjustPrice') ||
        todoTask?.editableFieldTags?.includes('declarationType') ||
        todoTask?.editableFieldTags?.includes('resourceCategory'))) {

        keyList.splice(1, 0, { index: '1-1', val: '', title: '' })
    }

    const total = calculateSummary(currentData, todoTask)
    // console.log("** ~~ total:", total)
    // 毛利率相关-配置权限
    // 涉及合同单价-执行方单价的权限
    const objectTotal: Record<string, boolean | undefined> = {
        totalPrice: [1].includes(detail?.sceneType),
        totalExecutorUnitPrice: detail?.showFlagA,
        totalAdjustPrice: [1].includes(detail?.sceneType) && todoTask.visibleFieldTags?.includes('applicationUnitPrice'),
        totalApproved: [1].includes(detail?.sceneType) && todoTask.visibleFieldTags?.includes('approvedUnitPrice')
    }
    return (
        <Table.Summary fixed>
            <Table.Summary.Row>
                {keyList.map((is: any, indexs: number) => {
                    const val = indexs === 0 ? (
                        <div style={{ minWidth: '28px' }}>合计</div>
                    ) :
                        totalNumList.includes(is.val) ?
                            total[`to_${is.val}`] :
                            isNumber(total[`to_${is.val}`]) ? (
                                total[`to_${is.val}`] > 0 ? (
                                    getNumtoString(total[`to_${is.val}`], 'price')
                                ) : (
                                    '--'
                                )
                            ) :
                                (total[`to_${is.val}`])
                    const colSpan = indexs === 0 ? 2 : indexs === 1 ? 0 : 1
                    const marginRight = indexs == keyList.length - 1 ? 32 : 0
                    const color = [
                        'totalAdjustPriceAndPrice',
                    ].includes(is.dataIndex)
                        ? val === '--'
                            ? '#000000'
                            : Number(val) > 0
                                ? '#45AF2E'
                                : '#F03C3C'
                        : '#000000'
                    return (
                        <Table.Summary.Cell
                            key={indexs}
                            index={indexs}
                            colSpan={colSpan}>
                            <div
                                // ref={registerRef(is.val)}
                                style={
                                    is.val
                                        ? { textAlign: is.align, color, marginRight }
                                        : { color, marginRight }
                                }
                            >
                                {val}
                            </div>
                        </Table.Summary.Cell>
                    )
                })}
            </Table.Summary.Row>
            {
                Number(detail?.sceneType) === 1 &&
                <Table.Summary.Row>
                    {keyList.map(
                        (
                            is: { val: string; span: number; dataIndex?: string },
                            indexs: number
                        ) => {
                            const marginRight = indexs == keyList.length - 1 ? 32 : 0
                            const keyIndex = KeyDataIndex[is.dataIndex ?? ''] ?? ''

                            return (
                                <Table.Summary.Cell
                                    key={indexs}
                                    index={indexs}
                                    colSpan={is.span}
                                >
                                    <div style={{ height: '32px', textAlign: 'end', color: '#9d9d9d' }}>
                                        {Object.keys(KeyDataIndex).includes(is.dataIndex ?? '') &&
                                            objectTotal?.[keyIndex] ? (
                                            <span>
                                                <span>
                                                    {grossMarginTitle[keyIndex]?.label}
                                                    毛利率：
                                                </span>
                                                <span style={{ color: '#333333', marginRight }}>
                                                    {grossMarginTitle[keyIndex]?.value && total[grossMarginTitle[keyIndex]?.value]
                                                        ? `${total[grossMarginTitle[keyIndex]?.value]}`
                                                        : '--'}
                                                </span>
                                            </span>
                                        ) : (
                                            ''
                                        )}
                                    </div>
                                </Table.Summary.Cell>
                            )
                        }
                    )}
                </Table.Summary.Row>
            }
        </Table.Summary>
    )
}
