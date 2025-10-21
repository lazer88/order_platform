import { getHvacDetail, getHvacReplyList } from "@/api/consult/hvac"
import DrawerView from "@/components/drawer-view"
import FormRender, { FormInstance } from "@/components/form-render"
import { optionView, schema } from '@shared/src/views/consult-hvac/config'
import { useEffect, useRef, useState } from "@shared/deps/react"
import dayjs from "@shared/deps/dayjs"
import { getOpptyProjectInfoDetail } from "@/api/consult/technical"
import { getTaskListPage, getUserTaskState } from "@/api/approval"
import { TaskInfo } from "@shared/src/views/consult/components/approval/interface"

type Props = {
    id: number
    open: boolean
    processInstanceId?: string
    onClose: Function
    onSubmit: Function
}
export default ({ id, open,processInstanceId, onClose, onSubmit}: Props) => {
    const formRef = useRef<FormInstance>(null)
    const [state, setState] = useState<any>()
    const init = () => {
		return new Promise<Partial<TaskInfo> | undefined>((resolve, reject) => {
			if (processInstanceId ) {
				getUserTaskState({ processInstanceId })
					.then(({ data }) => {
						const [info] = data ?? []
						console.log('我服了', info, state)
						if (info) {
							setState(info)
						} else {
							setState({ processInstanceId })
						}
						resolve(info)
					})
					.catch(reject)
			} else {
				resolve(void 0)
			}
		})
        }
    	const onAsyncInit = () => {
		return new Promise<Partial<TaskInfo> | undefined>((resolve, reject) => {
			Promise.all([init(), getTaskInfo()])
				.then(([taskInfo]) => resolve(taskInfo))
				.catch(reject)
		})
        }
        const getTaskInfo = () => {
            return new Promise<void>((resolve, reject) => {
                if (processInstanceId) {
                    getTaskListPage({ processInstanceId: processInstanceId })
                        .then(({ data }) => {
                            const list = data?.map((col: object, index: number) => ({ ...col, key: index + 1 }))
                            setState({ list })
                            resolve()
                        })
                        .catch(reject)
                } else {
                    resolve()
                }
            })
        }
    useEffect(() => {
        getHvacDetail(id).then(res => {
            const data = res.data
            getOpptyProjectInfoDetail({ id: data?.hvacDesignVO.opptyProjectId }).then(({ data: projectData }) => {
                // setProjectDetail({ ...data, id: values?.id })
                console.log( data.hvacDesignVO)
                formRef.current?.setValues({
                    ...data.hvacDesignVO,
                    ...projectData,
                    cardConsultInfoDTOList: {
                        ...data.hvacDesignItemVO,
                        projectAttachment: data.hvacDesignItemVO.projectAttachment?JSON.parse(data.hvacDesignItemVO.projectAttachment) : {}
                    },
                applicationTime: dayjs(data.applicationTime).format('YYYY-MM-DD hh:mm:ss'),
                projectCode: projectData.projectCode
            })
        })
        })
    }, [id])
    return (
        <DrawerView width={1200} title={'审批'} open={open} onClose={() => onClose()} footer={
            [{
                label: '取消',
                type: 'default',
                onClick: onClose,
            },{
                label: '提交',
                onClick: () => onSubmit([id]),
            }]}>
            <FormRender
                ref={formRef}
                schema={schema}
                readOnly
                widgets={{optionView}}
            />
        </DrawerView>
    )
}