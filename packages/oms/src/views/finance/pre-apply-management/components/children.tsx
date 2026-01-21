import FormRender, { FormInstance } from "@/components/form-render"
import { approvalSchema, optionView } from '@shared/src/views/consult-hvac/config'
import { useContext, useEffect, useRef, useState } from "@shared/deps/react"
import dayjs from "@shared/deps/dayjs"
import { getOpptyProjectInfoDetail } from "@/api/consult/technical"
import { queryTaskFormFieldPermission } from "@/api/finance/price-apply"
import { useSetState } from "@shared/deps/ahooks"
import { AContext } from "@/components/approval"
import { todoTaskType } from "@/views/approval/finance-price-application/view/interface"
import { message, Typography } from "@shared/deps/antd"
import { ReactBus } from "@/utils"
import modules from '../../../consult/consult-hvac/index.module.scss'
import { getApprovalDetail } from "@/api/finance/forecast/delay-apply"
import { delayApprovalSchema } from "../config"

export default ({id, onUpdateConfig, onClose}: any) => {
    const formRef = useRef<FormInstance>(null)
    const [state, setState] = useState<any>()
    const {
        taskId,
        onAsyncInit,
        onParamsHandler,
        taskKey,
        processInstanceId,
    } = useContext(AContext)
    const [todoTask, setTodoTask] = useSetState<Partial<todoTaskType>>({})

    const handleSubmit = (state: any, todoTask: any) => {
        onParamsHandler?.().then(async params => {
            const {actionType} = params
            const values = actionType === 1 ? await formRef.current?.validateFields(): formRef.current?.getValues()
            // completeTask({
            //     actTaskHandleDTO: params,
            //     "id":id,
            //     "replyDTO": {
            //         "consultHvacDesignId": id,
            //         "consultHvacDesignItemId": state?.hvacDesignItemVO?.id,
            //         ...todoTask.editableFieldTags?.includes('replyAttachment')?
            //         { "replyAttachment": values.cardConsultInfoDTOList.replyAttachment ? JSON.stringify(values.cardConsultInfoDTOList.replyAttachment) : undefined }:{},
            //         ...todoTask.editableFieldTags?.includes('replyContent') ? { "replyContent": values.cardConsultInfoDTOList.replyContent }:{},
            //     }
            // }).then(res => {
            //     if (res.data) {
            //         message.success('提交成功')
            //         onClose? onClose() :ReactBus.$emit('closeCurrentPage')
            //     }
            // })
        })
            
    }        

    useEffect(() => {
        const params = taskKey
            ? {
                    okButtonProps: {
                        onClick: () => handleSubmit(state, todoTask)
                    },
                    cancelButtonProps: {
                        value: undefined,
                        onClick: ()=> onClose? onClose() :ReactBus.$emit('closeCurrentPage')
                    }
              }
            : {
                    okButtonProps: {
                        show: false
                    },
                    cancelButtonProps: {
                        value: '关闭',
                        onClick: ()=>onClose? onClose() :ReactBus.$emit('closeCurrentPage')
                    }
              }
        onUpdateConfig?.(params)
    }, [taskKey, todoTask, state])

    const init = () => { 
            if (processInstanceId) {
            queryTaskFormFieldPermission({
                processInstanceId,
                taskKey
            })
                .then(({ data }) => {
                    const { invisibleFieldTags, visibleFieldTags, editableFieldTags, uneditableFieldTags } = data
                    setTodoTask({
                        taskId,
                        invisibleFieldTags,
                        visibleFieldTags,
                        editableFieldTags,
                        uneditableFieldTags
                    })
                })
        } else {
            onAsyncInit?.()
        }
        }
        
    useEffect(() => {
        getApprovalDetail(id).then(res => {
            const data = res.data
            formRef.current?.setValues({
                ...data,
                endTimeBeforeExtension: res.data.endTimeBeforeExtension? dayjs(res.data.endTimeBeforeExtension).format('YYYY-MM-DD hh:mm:ss'): '--',
                applicationTime: res.data.applicationTime? dayjs(res.data.applicationTime).format('YYYY-MM-DD hh:mm:ss'): '--',
                replyTime: res.data.replyTime? dayjs(res.data.replyTime).format('YYYY-MM-DD hh:mm:ss'): '--'
            })
            const fileTransfer = (list: any) => list ? JSON.parse(list).map((i: { name: string; src: string }) => ({ ...i, fileName: i.name, fileUrl: i.src, ossUrl: i.src })) : []
        })
        init()
    }, [id, processInstanceId])
    const viewDetail = ({value}: {value: string}) => {
    return <Typography.Link onClick={() => {}}>{ value}</Typography.Link>
}
    return <div  className={modules['consult-hvac']}>
            <FormRender
                ref={formRef}
                schema={delayApprovalSchema(0)}
                widgets={{optionView, viewDetail}}
            />
        </div>
}