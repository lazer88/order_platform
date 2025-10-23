import { getHvacDetail, getHvacReplyList } from "@/api/consult/hvac"
import DrawerView from "@/components/drawer-view"
import FormRender, { FormInstance } from "@/components/form-render"
import { optionView, schema } from '@shared/src/views/consult-hvac/config'
import { useEffect, useRef } from "@shared/deps/react"
import dayjs from "@shared/deps/dayjs"
import useConfirmModal from '@/hooks/use-comfirm-modal'
import { getOpptyProjectInfoDetail } from "@/api/consult/technical"
import { Form, Input } from "@shared/deps/antd"

type Props = {
    id: number
    open: boolean
    status?: number
    onClose: Function
    onReject: Function
    onReceive: Function
}
export default ({ id,status, open, onClose, onReject,onReceive}: Props) => {
    const formRef = useRef<FormInstance>(null)
    const [modal, ModalDOM] = useConfirmModal()
    useEffect(() => {
        getHvacDetail(id).then(res => {
            const data = res.data
            const fileTransfer = (list: any) =>  list? JSON.parse(list).map((i: { name: string; src: string}) => ({ fileName: i.name, fileUrl: i.src })): []
            getOpptyProjectInfoDetail({ id: data?.hvacDesignVO.opptyProjectId }).then(({ data: projectData }) => {
                formRef.current?.setValues({
                    ...data.hvacDesignVO,
                    ...projectData,
                    cardConsultInfoDTOList: {
                        ...data.hvacDesignItemVO,
                        projectAttachment: fileTransfer(data.hvacDesignItemVO?.projectAttachment),
                        replyAttachment: fileTransfer(data.hvacDesignReplyVO?.replyAttachment),
                        replyContent : data.hvacDesignReplyVO?.replyContent
                    },
                    applicationTime: dayjs(data.hvacDesignVO.applicationTime).format('YYYY-MM-DD hh:mm:ss'),
                    projectCode: projectData.projectCode
                })
            })
        })
    }, [id])
    	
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
                widgets={{optionView}}
            />
            {ModalDOM}
        </DrawerView>
    )
}