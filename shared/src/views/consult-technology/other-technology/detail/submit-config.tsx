import { ITechnologySubmit } from "./interface"
import { FormInstance, message, Table } from "@shared/deps/antd"
import { FormInstance as FormRenderInstance } from "@/components/form-render"
import { actionNameIsSave } from "./submit-config-v2"
import { setEndFile } from "../../product-selection/submit-config"

interface IApplyDomSubmit extends ITechnologySubmit {
    isReplyForm: React.RefObject<FormRenderInstance>
    techReplyForm: React.RefObject<FormRenderInstance>
}

interface IReplyRes {
    file?: {
        name: string;
        src: string;
    }[]
    replyContent?: string
}

interface ITechnologyReplyDTO {
    file?: string
    replyContent?: string 
    needTechReply: number
    businessInstruction?: string
    businessFile?: string
}

interface ITechnologySjbDTO {
    file?: string 
    replyContent?: string
}

interface IObj {
    id?: string | number 
    actTaskHandleDTO?: {
        variablesMap: {
            replyOption: number
            technologyConsultReplyType: number
            consultType: number
        };
        actionType?: number
        actionName?: string
        taskId?: string
        processInstanceId?: string
        fileList?: {
            fileName: string
            fileUrl: string
        }[]
        content?: string
        nextNodeAssigneeList?: number[]
        businessDataJson?: string
    };
    actionType?: number
    actionName?: string
    taskId?: string
    processInstanceId?: string
    fileList?: {
            fileName: string;
            fileUrl: string;
        }[];
    content?: string
    nextNodeAssigneeList?: number[]
    businessDataJson?: string
    technologyReplyDTO?: ITechnologyReplyDTO
    technologyReplySjbDTO?: ITechnologySjbDTO
}

const oldSubmit = async (params: IApplyDomSubmit) => {
    const {
        onParamsHandler,
        baseData,
        checkEditPermission,
        state,
        replyForm,
        opptyData,
        commerceReplyForm,
        setSubmitLoading,
        consultApprove,
        setOtherDrawer,
        getPageList,
        onSetApprovalState,
        isReplyForm,
        techReplyForm
    } = params
    onParamsHandler?.().then(async params => {
        const { actionType } = params
        let replyRes: IReplyRes = {}
        let isSave = true
        const isReply = await isReplyForm?.current?.validateFields()
        // 是否需要商技部答复没有编辑权限的话，跳过这块，只有商经部答复节点需要这个判断，只有这个节点有是否需要商技部答复编辑权限  或 到了商技部编辑，有商技部编辑权限
        isSave = !checkEditPermission?.deliveryReply?.needTechReply?.edit
            ? true
            : actionNameIsSave(isReply?.needTechReply, params?.actionName, baseData?.remark)
        if (!isSave) {
            return false
        }

        // 需要商技部答复，而且是否需要商技部答复有编辑权限的话,不校验，只有商经部答复节点需要这个判断，只有这个节点有是否需要商技部答复编辑权限
        const needTechReply =
            (isReply?.needTechReply === 1 && checkEditPermission?.deliveryReply?.needTechReply?.edit) ||
            checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit

        let obj: IObj = {
            ...params,
            id: state?.id,
            actTaskHandleDTO: {
                ...params,
                variablesMap: {
                    // 流程节点，商经部答复：1 转商技部答复：2 转商经部其他科室答复：3 驳回给用户：4；needTechReply为是否需要商技部答复， 是为1传2，为0传1
                    replyOption: isReply?.needTechReply === 1 ? 2 : 1,
                    // 流程需要塞一个没有意义的值
                    technologyConsultReplyType: 0,
                    // 流程需要加咨询类型，2为其他技术咨询
                    consultType: 2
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
            const businessValue = needTechReply ? await techReplyForm?.current?.validateFields() : undefined

            const technologyReplyDTO = {
                file: setEndFile(replyRes?.file),
                replyContent: replyRes?.replyContent,
                // 商经部内容
                needTechReply: isReply?.needTechReply,
                businessInstruction: businessValue?.businessInstruction,
                businessFile: setEndFile(businessValue?.businessFile), 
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
        // for (let i in checkEditPermission.deliveryReply) {
        //     if (checkEditPermission.deliveryReply[i].edit === false) {
        //         if (obj.technologyReplyDTO) {
        //             obj.technologyReplyDTO[i as ITechnologyReplyDTO] = undefined
        //         }
        //     }
        // }

        // 过滤商经部答复节点权限
        Object.keys(checkEditPermission.deliveryReply || {}).forEach(key => {
            if (checkEditPermission.deliveryReply[key].edit === false) {
                if (obj.technologyReplyDTO) {
                    delete obj.technologyReplyDTO[key as keyof ITechnologyReplyDTO]
                }
            }
        })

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

export { oldSubmit }