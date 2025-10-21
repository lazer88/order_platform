import { completeTask, getApprovalDetail, getHvacDetail, getHvacReplyList } from "@/api/consult/hvac"
import DrawerView from "@/components/drawer-view"
import FormRender, { FormInstance } from "@/components/form-render"
import { approvalSchema, optionView, schema } from '@shared/src/views/consult-hvac/config'
import { forwardRef, useContext, useEffect, useImperativeHandle, useRef, useState } from "@shared/deps/react"
import ApprovalTemplate, { FCP as TFCP } from '@/components/approval/components/template'
import dayjs from "@shared/deps/dayjs"
import { getOpptyProjectInfoDetail } from "@/api/consult/technical"
import { getTaskListPage, getUserTaskState } from "@/api/approval"
import { ApproveTaskProps, ParamsProps, TaskInfo } from "@shared/src/views/consult/components/approval/interface"
import { queryTaskFormFieldPermission } from "@/api/finance/price-apply"
import { useMemoizedFn, useSetState } from "@shared/deps/ahooks"
import { AContext } from "@/components/approval"
import TitleBar from "@/components/title-bar"
import { todoTaskType } from "@/views/approval/finance-price-application/view/interface"
import { Button, Space } from "@shared/deps/antd"
export default ({id, onUpdateConfig, onClose}: any) => {
    const formRef = useRef<FormInstance>(null)
    const [state, setState] = useState<any>()
    const {
		taskId,
		toggle,
		onAsyncInit,
		onParamsHandler,
		taskKey,
        taskName,
        processInstanceId,
		onSetApprovalState,
		onCancel
	} = useContext(AContext)
    const [todoTask, setTodoTask] = useSetState<Partial<todoTaskType>>({})

    const handleSubmit = async (state: any) => {
        onParamsHandler?.().then(async params => {
            const values = await formRef.current?.validateFields()
            
            completeTask({
                actTaskHandleDTO: params,
                "id":id,
                "replyDTO": {
                    "consultHvacDesignId": id,
                    "consultHvacDesignItemId": state.hvacDesignItemVO.id,
                    "replyAttachment": values.cardConsultInfoDTOList.replyAttachment? JSON.stringify(values.cardConsultInfoDTOList.replyAttachment): undefined,
                    "replyContent": values.cardConsultInfoDTOList.replyContent,
                }
            }).then(res => {
                if (res.data) {
                    onClose()
                }
            })
        })
            
    }        

    	useEffect(() => {
		const params = taskKey
			? {
					okButtonProps: {
						onClick: () => handleSubmit(state)
					},
					cancelButtonProps: {
                        value: undefined,
                        onClick: ()=> onClose()
					}
			  }
			: {
					okButtonProps: {
						onClick: () => handleSubmit(state),
						show: false
					},
					cancelButtonProps: {
                        value: '关闭',
                        onClick: ()=> onClose()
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
            const file = data.hvacDesignItemVO.projectAttachment? JSON.parse(data.hvacDesignItemVO.projectAttachment).map((i: { name: string; src: string}) => ({ fileName: i.name, fileUrl: i.src })): []
            getOpptyProjectInfoDetail({ id: data?.hvacDesignVO.opptyProjectId }).then(({ data: projectData }) => {
                // setProjectDetail({ ...data, id: values?.id })
                setState(data)
                formRef.current?.setValues({
                    ...data.hvacDesignVO,
                    ...projectData,
                    cardConsultInfoDTOList: {
                        ...data.hvacDesignItemVO,
                        projectAttachment:file
                    },
                applicationTime: dayjs(data.applicationTime).format('YYYY-MM-DD hh:mm:ss'),
                projectCode: projectData.projectCode
            })
        })
        })
        init()
    }, [id, processInstanceId])
    
    return <>
            <FormRender
                ref={formRef}
                schema={approvalSchema(todoTask)}
                widgets={{optionView}}
            />
        </>
}