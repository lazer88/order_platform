import { ParamsProps } from "@/components/approval/interface"
import { IConsultTechnology, IProductTechnologyParams, IProjectDetail, ITechnologyReplyPricingDTOS, ITechnologySubmit, TechnologyReplyDTO } from "./interface"
import { IResponseData } from "../../login/interface"
import { FormInstance, message, Table } from "@shared/deps/antd"
import { SetState } from "@shared/deps/ahooks"
import { FormInstance as FormRenderInstance } from "@/components/form-render"
import { checkTechReply, setReplyData, warningColumns } from "./config"
import { filterParamsByPermission, setEndFile } from "./submit-config"

interface IApplyDomV2Submit extends ITechnologySubmit {
    handleReply: React.RefObject<FormRenderInstance>
    otherHandleReply: React.RefObject<FormRenderInstance>
}

// 选项配置
const optionsConfig = [
  { name: '商经部答复', value: 0, bit: 1 << 2 }, // 二进制 100 (十进制 4)
  { name: '商经部其他科室答复', value: 2, bit: 1 << 1 }, // 二进制 010 (十进制 2)
  { name: '商技部答复', value: 1, bit: 1 << 0 } // 二进制 001 (十进制 1)
];

/**
 * 将选择的数组转换为二进制值
 * @param {Array} selectedArray - 选择的选项数组，如 [1, 2, 3]
 * @returns {number} - 转换后的十进制值
 */
export const arrayToBinaryValue = (selectedArray: number[]) => {
    let binaryValue = 0;
    
    selectedArray.forEach(item => {
        const option = optionsConfig.find(opt => opt.value === item);
        if (option) {
        binaryValue |= option.bit;
        }
    });
    
    return binaryValue;
}

/**
 * 将二进制值转换回选项数组
 * @param {number} binaryValue - 二进制值（十进制表示）
 * @returns {Array} - 选项数组
 */
export const binaryValueToArray = (binaryValue?: number) =>  {
    const result: number[] = [];
    if(!binaryValue){
        return undefined
    }
    optionsConfig.forEach(option => {
        if ((binaryValue & option.bit) !== 0) {
        result.push(option.value);
        }
    });
    
  return result.sort(); // 按数字排序，保持一致性
}

/**
 * 选择是，只能选转给技术部答复，选其他提示 "当前咨询单需商技部答复，审批动作需要选择转给技术部答复"
 * 选择否，只能选同意和驳回给用户，选转给技术部答复则提示 "当前咨询单无需商技部答复，审批动作不可选择转给技术部答复"
 */
const actionNameIsSave = (isReply: number, actionName?: string, remark?: string[]) => {
    // const actionName = params?.actionName; // 提取重复使用的变量
    // 是否为旧版本
    const isOld = remark?.includes('20251030')

    // // 需要技术部答复但未选择正确动作
    if (isReply === 1 && actionName !== "转给技术部答复" && isOld) {
        message.error('当前咨询单需商技部答复，审批动作需要选择转给技术部答复');
        return false;
    }

    // 无需技术部答复但选择了技术部动作
    if (isReply === 0 && actionName === "转给技术部答复" && isOld) {
        message.error('当前咨询单无需商技部答复，审批动作不可选择转给技术部答复');
        return false;
    }

    return true;
};

const applyDomV2Submit = async (params: IApplyDomV2Submit) => {
    const {
        onParamsHandler,
        setBtnLoading,
        technologyApprovalCompleteTask,
        setProjectOpen,
        onReset,
        consultTechnology,
        isReplyForm,
        checkEditPermission,
        commerceReplyMethod,
        replyMethod,
        projectDetail,
        detail,
        consultForm,
        pricingingform,
        commerceConsultForm,
        pricingingSJBform,
        techReplyForm,
        addConsultForm,
        SJBOpen,
        commerceAddConsultForm,
        state,
        technologyReplyPricingSJBDTOS,
        setModalData,
        handleReply,
        otherHandleReply
    } = params || {}
    onParamsHandler?.().then(async params => {
        const approveMethod = (endParams: IProductTechnologyParams) => {
            setBtnLoading(true)
            technologyApprovalCompleteTask(endParams).then(({ data }) => {
                setBtnLoading(false)
                message.success('审批成功')
                setProjectOpen({ open: false })
                onReset()
            }).catch((e) => {
                console.log(e);
                setBtnLoading(false)
            })
        }
        let endParams: IProductTechnologyParams = {}
        let isSave = true
        // 是否需要商技部答复 

        // 驳回不校验
        const isReply = params?.actionType === 2 ? await handleReply?.current?.getValues() : await handleReply?.current?.validateFields()
        // 是否需要商技部答复没有编辑权限的话，跳过这块，只有商经部答复节点需要这个判断，只有这个节点有是否需要商技部答复编辑权限
        isSave = !checkEditPermission?.deliveryReply?.needTechReply?.edit ? true : actionNameIsSave(isReply?.needTechReply, params?.actionName, consultTechnology?.remark)
        if (!isSave) {
            return false
        }

        let isRemark = false
        let isRemarkSjb = false
        const technologyConsultReplyTypeSjb = commerceReplyMethod?.current?.getValueByPath?.('technologyConsultReplyTypeSjb')
        if ([2, 3]?.includes(technologyConsultReplyTypeSjb)) {
            isRemarkSjb = true
        }
        const technologyConsultReplyType = replyMethod?.current?.getValueByPath?.('technologyConsultReplyType') || []
        if (technologyConsultReplyType?.some((item: number) => [2, 3].includes(item))) {
            isRemark = true
        }
        // 驳回不校验表单数据，也不传表单数据
        if (params?.actionType === 2 && params?.actionName !== "转给技术部答复") {
            endParams = {
                actTaskHandleDTO: {
                    ...params, variablesMap: {
                        // 1 商经部答复 2 转商技部答复 3 转商经部其他科室答复
                        replyOption: isReply?.needTechReply?.map((v: number) => v + 1)?.join(','),
                        // 需要商技部答复，1 有商技部答复，3为商技部和商经部其他科室答复，也有商技部答复
                        technologyConsultReplyType: [1, 3]?.includes(checkTechReply(isReply?.needTechReply) || 0) ? technologyConsultReplyTypeSjb : technologyConsultReplyType?.[0],
                        // 流程需要加咨询类型，1为产品选型
                        consultType: 1,
                        // 总部参与方式
                        participationMode: projectDetail?.participationMode
                    }
                },
                id: detail?.id,
            }
        } else {
            // 在商经部节点 有转给其他科室答复编辑权限
            const firstNeed = isReply?.needTechReply?.length > 0 && checkEditPermission?.deliveryReply?.businessInternalInstruction?.edit
            // 需要商技部答复，而且是否需要商技部答复有编辑权限的话,不校验，只有商经部答复节点需要这个判断，只有这个节点有是否需要商技部答复编辑权限  或 到了商技部编辑，有商技部编辑权限
            const needTechReply = firstNeed || checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit
            // 原来的产品选型数据
            const [consultRes, replyPricing] = await Promise.all([
                needTechReply    // 商经部第一个节点现在不用校验了 250918  // 第一个节点选否要校验 250929
                    ? consultForm?.current?.getValues()
                    : consultForm?.current?.validateFields(),
                needTechReply    // 商经部第一个节点现在不用校验了 250918  // 第一个节点选否要校验 250929
                    ? pricingingform?.getFieldsValue()
                    : pricingingform?.validateFields()
            ]);

            // 商技部数据
            // 有编辑权限才直接校验
            const [SJBConsultRes, SJBReplyPricing] = await Promise.all([
                !checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit
                    ? commerceConsultForm?.current?.getValues()
                    : commerceConsultForm?.current?.validateFields(),
                !checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit
                    ? pricingingSJBform?.getFieldsValue()
                    : pricingingSJBform?.validateFields()
            ]);

            // 有选答复的权限(即为第一个节点)
            const hasNeedTechReplyEdit = checkEditPermission?.deliveryReply?.needTechReply?.edit
            // 有商技部答复权限，即商经部模块不可编辑
            const hasTechnologyReplySjbVOEdit = checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit
            // （商经部其他科室答复2 || 商经部答复 0）
            const unCheckReply = [2, 0]

            // 第一个节点，选（商经部其他科室答复2 || 商经部答复 0） || 有商技部答复权限，即商经部模块不可编辑
            const addUnValida = (hasNeedTechReplyEdit && (SJBOpen || isReply?.needTechReply?.some((item: number) => unCheckReply.includes(item)) )) || hasTechnologyReplySjbVOEdit

            // 除了上述情况不校验商经部最终答复模块外，其他情况都校验
            const addConsultValue = !addUnValida && await addConsultForm?.current?.validateFields()
            if (!addUnValida) {
                addConsultValue.file = setEndFile(addConsultValue?.file)
            }

            const hasDeliveryReplyEdit = checkEditPermission?.deliveryReply?.internalReplyContent?.edit === true

            const [remarkValue, remarkSjbValue, applyV2Value] = await Promise.all([
                isRemark ? addConsultForm?.current?.validateFields() : Promise.resolve(undefined),
                isRemarkSjb ? commerceAddConsultForm?.current?.validateFields() : Promise.resolve(undefined),
                hasDeliveryReplyEdit ? otherHandleReply?.current?.validateFields() : Promise.resolve(undefined)
            ]);

            // 构建商技部答复DTO
            const buildTechnologyReplySjbDTO = () => {
                const sjbData = setReplyData({
                    ...SJBConsultRes,
                    technologyConsultReplyType: technologyConsultReplyTypeSjb,
                    ...remarkSjbValue
                }, state?.id);
                
                return sjbData ? { ...sjbData } : undefined;
            };
            
            endParams = {
                actTaskHandleDTO: {
                    ...params, variablesMap: {
                        // 流程节点，商经部答复：1 转商技部答复：2 转商经部其他科室答复：3 驳回给用户：4；needTechReply为是否需要商技部答复， 是为1传2，为0传1
                        replyOption: isReply?.needTechReply?.map((v: number) => v + 1)?.join(','),
                        // 需要商技部答复，1 有商技部答复
                        technologyConsultReplyType: isReply?.needTechReply?.includes?.(1) ? technologyConsultReplyTypeSjb : technologyConsultReplyType?.[0],
                        // 流程需要加咨询类型，1为产品选型
                        consultType: 1,
                        // 总部参与方式
                        participationMode: projectDetail?.participationMode
                    }
                },
                id: detail?.id,
                // 商技部有编辑权限的时候，商经部数据不传
                technologyReplyDTO: checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit ? undefined : {
                    ...setReplyData({
                        ...consultRes,
                        // 答复方式要提交的字段
                        ...remarkValue, ...applyV2Value
                    }, state?.id),
                    // 商经部内容
                    needTechReply: arrayToBinaryValue(isReply?.needTechReply),
                    businessInstruction: isReply?.businessInstruction,
                    businessFile: setEndFile(isReply?.businessFile),
                    // 商经部其他科室答复
                    businessInternalInstruction: isReply?.businessInternalInstruction,
                    businessInternalFile: setEndFile(isReply?.businessInternalFile),
                    // 答复方式
                    technologyConsultReplyType: technologyConsultReplyType?.[0],
                    // 商经部最终答复销售公司添加字段
                    ...addConsultValue
                },
                // 商技部有编辑权限的时候，商经部数据不传
                technologyReplyPricingDTOS: checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit ? undefined : replyPricing?.materialDetailList,
                // technologyReplyPricingDTOS: replyPricing?.materialDetailList ? replyPricing?.materialDetailList : technologyReplyPricingDTOS?.pricingReplies,
                technologyReplySjbDTO: buildTechnologyReplySjbDTO(),
                technologyReplyPricingSjbDTOS: SJBReplyPricing?.materialDetailList ? SJBReplyPricing?.materialDetailList : technologyReplyPricingSJBDTOS?.pricingReplies,
            }

            // 商经部核价物料信息，若只有一个type = '3'，没有生产用编码和数量，传空
            if (endParams?.technologyReplyPricingDTOS?.length === 1 && !endParams?.technologyReplyPricingDTOS?.[0]?.code && !endParams?.technologyReplyPricingDTOS?.[0]?.qty) {
                endParams.technologyReplyPricingDTOS = []
            }
            // 根据权限过滤参数
            const { result: filteredParams, warningList } = filterParamsByPermission(
                endParams,
                checkEditPermission,
                firstNeed
            )
            endParams = filteredParams
            // 跳过商经部答复节点
            if (warningList?.length > 0 && !firstNeed) {
                setModalData({
                    visible: true,
                    tableContent: <Table
                        columns={warningColumns}
                        dataSource={warningList}
                        pagination={false}
                    ></Table>,
                    onConfirm: () => {
                        setModalData({ visible: false })
                        approveMethod(endParams)
                    }
                })
                return false
            }
        }
        approveMethod(endParams)
    })
}

export { applyDomV2Submit }