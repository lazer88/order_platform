import { getHvacDetail, getHvacReplyList } from "@/api/consult/hvac"
import DrawerView from "@/components/drawer-view"
import FormRender, { FormInstance } from "@/components/form-render"
import { dict, optionView, schema } from '@shared/src/views/consult-hvac/config'
import { useState } from "@shared/deps/react"
import { Rate, Table } from '@shared/deps/antd'
import { useEffect, useRef } from "@shared/deps/react"
import dayjs from "@shared/deps/dayjs"
import { getOpptyProjectInfoDetail } from "@/api/consult/technical"
import TitleBar from "@/components/title-bar"
import { tabColumns } from "../../consult-technology/product-selection/see/config"
import SaleEvaluationForm from "./SaleEvaluationForm"
import store from "@/store"
import { rateReadOnly } from "@shared/src/views/consult-technology/product-selection/components/rate-config/config"
import { getBtnJurisdiction } from "@/utils"

type Props = {
    id: number
    open: boolean
    onClose: Function
}
export default ({ id, open, onClose }: Props) => {
    const formRef = useRef<FormInstance>(null)
    const { user } = store.getState().counter

    const loadData = () => {
        getHvacDetail(id).then(res => {
            const data = res.data
            
            const fileTransfer = (list: any) => list ? JSON.parse(list)?.map((i: { fileName?: string; name?: string; fileUrl?: string; src: string }) => ({ ...i, fileName: i.fileName || i.name, fileUrl: i.fileUrl || i.src, ossUrl: i.fileUrl ||i.src })) : []
            getOpptyProjectInfoDetail({ id: data?.opptyProjectId }).then(({ data: projectData }) => {
                getHvacReplyList({ hvacDesignId: id }).then(resp => {
                    formRef.current?.setValues({
                        ...data,
                        ...projectData,
                        cardConsultInfoDTOList: {
                            ...data.consultHvacDesignItemVOList[0],
                            projectAttachment: fileTransfer(data.consultHvacDesignItemVOList[0]?.projectAttachment),
                            ...data.consultHvacDesignReplyVO,
                            saleEvaluationStatus: (data?.applicationPerson == user.nickname)&& getBtnJurisdiction('/consult/consult-hvac/hvac-evaluate')? data.consultHvacDesignItemVOList?.[0]?.saleEvaluationStatus : undefined, // 评价状态优先取 reply 里的，兼容老数据
                            replyAttachment: fileTransfer(data.consultHvacDesignReplyVO?.replyAttachment),
                            replyRecord: resp.data.map((o: any) => ({ ...o, action: dict?.consult_action_type?.find(i => i.value == o.actionType)?.label })),
                        },
                        applicationTime: dayjs(data.applicationTime).format('YYYY-MM-DD hh:mm:ss'),
                        projectCode: projectData.projectCode,
                    })
                })
            })
        })
    }

    useEffect(() => {
        if (id && open) {
            loadData()
        }
    }, [id, open])

    const replyRecord = (props: any) => {
        const { value } = props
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

    /** 评价表单 widget（待评价时展示） */
    const evaluationForm = (props: any) => {
        if (props.value !== 1) return null
        return (
            <SaleEvaluationForm
                evaluationId={id}
                onSuccess={(newStatus) => {
                    loadData()
                    // 刷新表单数据以更新 cardConsultInfoDTOList 里的评价字段
                    setTimeout(loadData, 300)
                }}
            />
        )
    }

    return (
        <DrawerView width={1500} title={'查看'} open={open} footer={[{ label: '确定', onClick: onClose }]} onClose={() => onClose()}>
            <FormRender
                ref={formRef}
                schema={schema(false)}
                readOnly
                widgets={{ optionView, replyRecord, evaluationForm:evaluationForm,rateReadOnly }}
            />
        </DrawerView>
    )
}
