import { rejectProductionLine } from '@/api/produce-center/produce-plan'
import DrawerView from '@/components/drawer'
import FormRender, { FormInstance, Schema, WidgetProps } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
// import produceList from '../produceForm'
import { useBoolean } from '@/hooks'
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { SetState } from 'ahooks/lib/useSetState'
import { Drawer, Form, message, Table } from '@shared/deps/antd'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
const dict = await DictHandler(
    'order_type,order_production_task_detail_reject_handle_type',
    {
        structure: ObjectMapStructure
    }
)

type Props = {
    rejectOpen: {
        open: boolean;
        id: number;
    }
    setRejectOpen: SetState<{
        open: boolean;
        id: number;
    }>
    updataPage: () => void
}
type TProductForm = {
    aaa: string
    produceModel?: number[]
} & WidgetProps
export default function submit(props: Props) {
    const { rejectOpen, setRejectOpen, updataPage } = props
    const ref = useRef<FormInstance>(null)

    const [loading, setLoading] = useBoolean(false)
    const submit = () => {
        ref?.current?.validateFields().then(async res => {
            console.log(res);
            setLoading.on()

            let params = {
                productionTaskDetailId: rejectOpen.id,
                rejectHandleType: res.solveWay,
                rejectNotes: res.rejectDesc
            }
            try {
                await rejectProductionLine(params)
                setLoading.off()
                message.success('成功驳回')
                updataPage()
                setRejectOpen({
                    open: false
                })
            } catch (error) {
                setLoading.off()

            }

        })
    }
    useEffect(() => {
        if (!rejectOpen.open) {
            setLoading.off()
            ref?.current?.resetFields()
        }
    }, [rejectOpen.open])
    const tableDom = () => {
        return <Table></Table>
    }
    const [produceModel, setProduceModel] = useState([])
    const watch = {
        'produceModel': (e: any) => {
            console.log(e);
            setProduceModel(e)
        }
    }
    const getSchema = () => {
        const schema: Schema = {
            type: 'object',
            column: 1,
            labelCol: 4,
            fieldCol: 20,
            displayType: 'row',
            properties: {
                title1: {
                    widget: 'titleBar',
                    props: {
                        label: '处理方式'
                    }
                },
                solveWay: {
                    type: 'string',
                    title: '处理方式',
                    widget: 'select',
                    rules: [{ required: true, message: '请选择处理方式' }],
                    placeholder: '请选择',
                    props: {
                        options: dict?.map?.order_production_task_detail_reject_handle_type
                    }
                },
                rejectDesc: {
                    type: 'string',
                    title: '驳回说明',
                    rules: [{ required: true, message: '请输入驳回说明' }],
                    placeholder: '请输入驳回说明',
                    widget: 'textArea',
                    props: {
                        maxLength: 100
                    }
                }
            }
        }
        return schema
    }
    return (
        <DrawerView
            width={700}
            title={'驳回'}
            okButtonProps={{ value: '确定', loading }}
            onOk={submit}
            open={rejectOpen.open}
            onClose={() => setRejectOpen({ open: false })}
        >
            <FormRender ref={ref} schema={getSchema()} widgets={{ TitleBar, tableDom }} watch={watch}></FormRender>
        </DrawerView>
    )
}
