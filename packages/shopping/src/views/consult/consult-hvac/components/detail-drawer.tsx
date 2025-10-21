import { getHvacDetail, getHvacReplyList } from "@/api/consult/hvac"
import DrawerView from "@/components/drawer-view"
import FormRender, { FormInstance } from "@/components/form-render"
import { optionView, schema } from '@shared/src/views/consult-hvac/config'
import { useEffect, useRef } from "@shared/deps/react"
import dayjs from "@shared/deps/dayjs"
import { getOpptyProjectInfoDetail } from "@/api/consult/technical"
import TitleBar from "@/components/title-bar"
import { Table } from "@shared/deps/antd"
import { tabColumns } from "../../consult-technology/product-selection/see/config"

type Props = {
    id: number
    open: boolean
    onClose: Function
}
export default ({ id, open, onClose }: Props) => {
    const formRef = useRef<FormInstance>(null)
    useEffect(() => {
        getHvacDetail(id).then(res => {
            const data = res.data
            const file = JSON.parse(data.consultHvacDesignItemVOList[0].projectAttachment).map((i: { name: string; src: string}) => ({ fileName: i.name, fileUrl: i.src }))
            getOpptyProjectInfoDetail({ id: data?.opptyProjectId }).then(({ data: projectData }) => {
                getHvacReplyList({ hvacDesignId: id }).then(resp => {
                console.log(res)
                formRef.current?.setValues({
                    ...data,
                    ...projectData,
                    cardConsultInfoDTOList: {
                        ...data.consultHvacDesignItemVOList[0],
                        projectAttachment: data.consultHvacDesignItemVOList[0].projectAttachment ? file: {},
                        ...data.consultHvacDesignReplyVO,
                        replyRecord: resp.data
                    },
                applicationTime: dayjs(data.applicationTime).format('YYYY-MM-DD hh:mm:ss'),
                projectCode: data.consultHvacDesignItemVOList[0].code
            })
        })
        })
            })
        

    }, [id])
    const replyRecord = (props: any) => {
        const { value, } = props
        return <div>
            <TitleBar label={'答复进度'}></TitleBar>
                        <Table
                            rowKey={'id'}
                            pagination={false}
                            columns={tabColumns}
                            dataSource={value}
                        />
        </div>
    }
    return (
        <DrawerView width={1200} title={'查看'} open={open} onClose={()=>onClose()}>
            <FormRender
                ref={formRef}
                schema={schema}
                readOnly
                widgets={{optionView, replyRecord}}
            />
        </DrawerView>
    )
}