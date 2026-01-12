import { FormInstance as FormRenderInstance } from "@/components/form-render"
import { ITechnologySubmit } from "./interface"
import { FormInstance, message, Table } from "@shared/deps/antd"
import { checkTechReply } from "../../product-selection/config"
import { setEndFile } from "../../product-selection/submit-config"
import { arrayToBinaryValue } from "../../product-selection/submit-config-v2"


interface IApplyDomV2Submit extends ITechnologySubmit {
    handleReply: React.RefObject<FormRenderInstance>
    otherHandleReply: React.RefObject<FormRenderInstance>
}

// 是否需要商技部答复
/**
 * 选择是，只能选转给技术部答复，选其他提示 "当前咨询单需商技部答复，审批动作需要选择转给技术部答复"
 * 选择否，只能选同意和驳回给用户，选转给技术部答复则提示 "当前咨询单无需商技部答复，审批动作不可选择转给技术部答复"
 */
export const actionNameIsSave = (isReply: number, actionName?: string, remark?: string[]) => {
    // const actionName = params?.actionName // 提取重复使用的变量
    // 是否为旧版本
    const isOld = remark?.includes('20251030')

    // 需要技术部答复但未选择正确动作
    if (isReply === 1 && actionName !== '转给技术部答复' && isOld) {
        message.error('当前咨询单需商技部答复，审批动作需要选择转给技术部答复')
        return false
    }

    // 无需技术部答复但选择了技术部动作
    if (isReply === 0 && actionName === '转给技术部答复' && isOld) {
        message.error('当前咨询单无需商技部答复，审批动作不可选择转给技术部答复')
        return false
    }

    return true
}

const applyDomV2Submit = async (params: IApplyDomV2Submit) => {
    const {
        onParamsHandler,
        baseData,
        handleReply,
        checkEditPermission,
        state,
        replyForm,
        opptyData,
        commerceReplyForm,
        otherHandleReply,
        setSubmitLoading,
        consultApprove,
        setOtherDrawer,
        getPageList,
        onSetApprovalState
    } = params
    onParamsHandler?.().then(async params => {
        const { actionType } = params
        let replyRes: any = {}
        let isSave = true
        
        // 驳回不校验
        const isReply = params?.actionType === 2 ? await handleReply?.current?.getValues() : await handleReply?.current?.validateFields()
        // 是否需要商技部答复没有编辑权限的话，跳过这块，只有商经部答复节点需要这个判断，只有这个节点有是否需要商技部答复编辑权限  或 到了商技部编辑，有商技部编辑权限
        isSave = !checkEditPermission?.deliveryReply?.needTechReply?.edit
            ? true
            : actionNameIsSave(isReply?.needTechReply, params?.actionName, baseData?.remark)
        if (!isSave) {
            return false
        }

        // 需要商技部答复，而且是否需要商技部答复有编辑权限的话,不校验，只有商经部答复节点需要这个判断，只有这个节点有是否需要商技部答复编辑权限
        const needTechReply =
            (isReply?.needTechReply?.length > 0 && checkEditPermission?.deliveryReply?.needTechReply?.edit) ||
            checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit

        let obj: any = {
            ...params,
            id: state?.id,
            actTaskHandleDTO: {
                ...params,
                variablesMap: {
                    // 流程节点，商经部答复：1 转商技部答复：2 转商经部其他科室答复：3 驳回给用户：4；needTechReply为是否需要商技部答复， 是为1传2，为0传1
                    replyOption: isReply?.needTechReply?.map((v: number) => v + 1)?.join(','),
                    // 流程需要塞一个没有意义的值
                    technologyConsultReplyType: 0,
                    // 流程需要加咨询类型，2为其他技术咨询
                    consultType: 2,
                    // 总部参与方式
                    participationMode: opptyData?.participationMode
                }
            },
            // technologyReplyDTO,
            // technologyReplySjbDTO
        }

        // 1 通过 2驳回 不传回复内容 转给技术部答复要传
        if (actionType == 1 || params?.actionName === '转给技术部答复') {
            replyRes = needTechReply
                ? await replyForm?.current?.getValues()
                : await replyForm?.current?.validateFields() // 回复内容
            // 商技部数据
            // 有编辑权限才直接校验
            // const SJBConsultRes = await commerceReplyForm?.current?.validateFields()
            const SJBConsultRes = !checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.check
                ? await commerceReplyForm?.current?.getValues()
                : await commerceReplyForm?.current?.validateFields()

            // 商经部添加字段数据
            // const businessValue = needTechReply ? await techReplyForm?.current?.validateFields() : undefined
            let isApplyV2Value = false 
            isApplyV2Value = checkEditPermission?.deliveryReply?.internalReplyContent?.edit === true ? true : false
            const applyV2Value = isApplyV2Value ? await otherHandleReply?.current?.validateFields() : undefined
            const technologyReplyDTO = {
                file: setEndFile(replyRes?.file),
                replyContent: replyRes?.replyContent,
                // 商经部内容
                needTechReply: arrayToBinaryValue(isReply?.needTechReply),
                businessInstruction: isReply?.businessInstruction,
                businessFile: setEndFile(isReply?.businessFile),
                businessInternalInstruction: isReply?.businessInternalInstruction,
                businessInternalFile: setEndFile(isReply?.businessInternalFile),
                internalReplyContent: applyV2Value?.internalReplyContent,
                internalFile: setEndFile(applyV2Value?.internalFile), 
            }
            const technologyReplySjbDTO = {
                file: setEndFile(SJBConsultRes?.file),
                replyContent: SJBConsultRes?.replyContent
            }
            // 商技部有编辑权限的时候，商经部数据不传
            obj.technologyReplyDTO = checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit
                ? undefined
                : technologyReplyDTO
            obj.technologyReplySjbDTO = technologyReplySjbDTO
        }

        // 没有编辑权限不传参
        for (let i in checkEditPermission.deliveryReply) {
            if (checkEditPermission.deliveryReply[i].edit === false) {
                if (obj.technologyReplyDTO) {
                    obj.technologyReplyDTO[i] = undefined
                }
            }
        }

        // 商技部没有编辑权限，商技部数据不传
        for (let i in checkEditPermission.technologyReplySjbVO) {
            if (checkEditPermission.technologyReplySjbVO[i].edit === false) {
                // if(obj.technologyReplySjbDTO){
                obj.technologyReplySjbDTO = undefined
                // }
            }
        }

        onSetApprovalState?.({ submit: true })
        setSubmitLoading.on()
        consultApprove(obj)
            .then(() => {
                message.success('审批成功')
                setOtherDrawer && setOtherDrawer({ open: false })
                getPageList && getPageList()
                setSubmitLoading.off()
            })
            .catch(() => {
                onSetApprovalState?.({ submit: false })
                setSubmitLoading.off()
            })
    })
}

export { applyDomV2Submit }