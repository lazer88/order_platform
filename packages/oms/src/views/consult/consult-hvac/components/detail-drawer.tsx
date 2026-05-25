import { getHvacDetail, getHvacReplyList } from "@/api/consult/hvac"
import DrawerView from "@/components/drawer-view"
import FormRender, { FormInstance } from "@/components/form-render"
import { optionView, schema } from '@shared/src/views/consult-hvac/config'
import { useEffect, useRef, useState } from "@shared/deps/react"
import dayjs from "@shared/deps/dayjs"
import useConfirmModal from '@/hooks/use-confirm-modal'
import { getOpptyProjectInfoDetail } from "@/api/consult/technical"
import { Form, Input, Rate, Table } from "@shared/deps/antd"
import { getTaskListPage } from "@/api/approval"
import Template from "@/components/template"
import { columns } from "@/components/approval/config"
import TitleBar from "@/components/title-bar"
import SaleEvaluationForm from "@shopping/views/consult/consult-hvac/components/SaleEvaluationForm"
import store from "@/store"
import { rateReadOnly } from "@shared/src/views/consult-technology/product-selection/components/rate-config/config"

type Props = {
    id: number
    open: boolean
    status?: number
    processInstanceId?: string
    onClose: Function
    onReject: Function
    onReceive: Function
}
export default ({ id,status, open, onClose, onReject,onReceive, processInstanceId}: Props) => {
    const formRef = useRef<FormInstance>(null)
    const [modal, ModalDOM] = useConfirmModal()
    const [state, setState] = useState<{list: []}>({
		list: [],
	})
    const { user } = store.getState().counter
    useEffect(() => {
        loadData()
        getTaskInfo()
    }, [id])
    const loadData = () => { 
        getHvacDetail(id).then(res => {
            const data = res.data
            const fileTransfer = (list: any) => list ? JSON.parse(list).map((i: { name: string; src: string }) => ({ fileName: i.name, fileUrl: i.src, ossUrl: i.src })) : []
            getOpptyProjectInfoDetail({ id: data?.hvacDesignVO.opptyProjectId }).then(({ data: projectData }) => {
                formRef.current?.setValues({
                    ...data.hvacDesignVO,
                    ...projectData,
                    cardConsultInfoDTOList: {
                        ...data.hvacDesignItemVO,
                        projectAttachment: fileTransfer(data.hvacDesignItemVO?.projectAttachment),
                        replyAttachment: fileTransfer(data.hvacDesignReplyVO?.replyAttachment),
                        replyContent: data.hvacDesignReplyVO?.replyContent,
                        ...data.consultHvacDesignReplyVO,
                        saleEvaluationStatus: data.hvacDesignVO?.applicationPerson == user.nickname ? data.hvacDesignItemVO?.saleEvaluationStatus : undefined, // 评价状态优先取 reply 里的，兼容老数据
                    },
                    applicationTime: dayjs(data.hvacDesignVO.applicationTime).format('YYYY-MM-DD hh:mm:ss'),
                    projectCode: projectData.projectCode
                })
            })
        })
    }
    const getTaskInfo = () => {
        if (processInstanceId) {
            getTaskListPage({ processInstanceId: processInstanceId })
                .then(({ data }) => {
                    const list = data?.map((col: object, index: number) => ({ ...col, key: index + 1 }))
                    setState({ list })
                })
        }
    }
    const handleReject = (id: number) => {
        modal.open({
                title: '驳回给用户',
                onCancel: () => modal.close(),
                description: '',
                type: 'form',
                formConfig: {
                    content: <>
                        <Form.Item
                            label="驳回意见"
                            required
                            name={'content'}
                        >
                            <Input.TextArea placeholder="请输入驳回意见(300字符内)" maxLength={300}/>
                        </Form.Item>
                    </>
                },
                onConfirm: (e: any) => onReject({ consultId: id, ...e }),
                footer: undefined
            }
            )
    }
    const evaluationForm = (props: any) => {
            
        if (props.value !== 1) return null
        return (
            <SaleEvaluationForm
                evaluationId={id}
                onSuccess={(newStatus) => {
                    loadData()
                }}
            />
        )
    }
    return (
        <DrawerView width={1200} title={'查看'} open={open} onClose={() => onClose()}
            footer={
                status == 124 ?
                    [{
                        label: '取消',
                        type: 'default',
                        onClick: onClose,
                    },{
                        label: '驳回',
                        type: 'default',
                        danger: true,
                        onClick: () => handleReject(id),
                    },{
                        label: '接单',
                        onClick: () => onReceive([id]),
                    }] : [{
                        label: '确定',
                        type: 'default',
                        onClick: onClose,
                    }]
            }>
            <FormRender
                ref={formRef}
                schema={schema}
                readOnly
                widgets={{optionView, evaluationForm:evaluationForm, rateReadOnly}}
            />
            <Template open={!(!processInstanceId )}>
				<TitleBar label="审批记录" style={{ marginTop: '40px' }} />
				<Table rowKey="id" columns={columns} dataSource={state.list} pagination={false} />
			</Template>
            {ModalDOM}
        </DrawerView>
    )
}