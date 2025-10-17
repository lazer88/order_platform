import { getHvacDetail, getHvacReplyList } from "@/api/consult/hvac"
import DrawerView from "@/components/drawer-view"
import FormRender, { FormInstance } from "@/components/form-render"
import { optionView, schema } from '@shared/src/views/consult-hvac/config'
import { useEffect, useRef } from "@shared/deps/react"
import dayjs from "@shared/deps/dayjs"
import { getOpptyProjectInfoDetail } from "@/api/consult/technical"

type Props = {
    id: number
    open: boolean
    onClose: Function
    onReject: Function
    onReceive: Function
}
export default ({ id, open, onClose, onReject,onReceive}: Props) => {
        const formRef = useRef<FormInstance>(null)
    useEffect(() => {
        getHvacDetail(id).then(res => {
            const data = res.data
            const file = data.hvacDesignItemVO.projectAttachment? JSON.parse(data.hvacDesignItemVO.projectAttachment).map((i: { name: string; src: string}) => ({ fileName: i.name, fileUrl: i.src })): []
            getOpptyProjectInfoDetail({ id: data?.hvacDesignVO.opptyProjectId }).then(({ data: projectData }) => {
                // setProjectDetail({ ...data, id: values?.id })
                console.log( data.hvacDesignVO)
                formRef.current?.setValues({
                    ...data.hvacDesignVO,
                    ...projectData,
                    cardConsultInfoDTOList: {
                        ...data.hvacDesignItemVO,
                        projectAttachment: file
                    },
                applicationTime: dayjs(data.applicationTime).format('YYYY-MM-DD hh:mm:ss'),
                projectCode: projectData.projectCode
            })
        })
        })
    }, [id])
    return (
        <DrawerView width={1200} title={'查看'} open={open} onClose={() => onClose()} footer={
            [{
                label: '取消',
                type: 'default',
                onClick: onClose,
            },{
                label: '驳回',
                type: 'default',
                onClick: () => onReject(id),
            },{
                label: '接单',
                onClick: () => onReceive([id]),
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