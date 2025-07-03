import DrawerView from '@/components/drawer'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
// import produceList from '../produceForm'
import { useBoolean } from '@/hooks'
import { Drawer, Form, message, Table } from '@shared/deps/antd'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { getSchema } from './config'
import { SetState } from 'ahooks/lib/useSetState'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { assignBase, assignBaseViewById } from '@/api/produce-center/produce-plan'
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'

const dict = await DictHandler(
    'order_production_task_detail_production_type,',
    {
        structure: ObjectMapStructure
    }
)
type Props = {
    assignOpen: {
        open: boolean;
        id: number;
    }
    setAssignOpenOpen: SetState<{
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
    const { assignOpen, setAssignOpenOpen, updataPage } = props
    const ref = useRef<FormInstance>(null)

    const [loading, setLoading] = useBoolean(false)
    const submit = () => {
        ref?.current?.validateFields().then(async res => {
            setLoading.on()
            console.log(res);
            try {
                await assignBase({ id: assignOpen.id, assignBase: res.assignBase })
                setLoading.off()
                message.success('指派基地成功')
                updataPage()
                setAssignOpenOpen({
                    open: false
                })
            } catch (error) {
                setLoading.off()

            }
        })
    }
    useEffect(() => {
        if (!assignOpen.open) {
            setLoading.off()
            ref.current?.resetFields()
        } else {
            getBaseDetail()
        }
    }, [assignOpen.open])
    const getBaseDetail = useMemoizedFn(async () => {
        let res = await assignBaseViewById(assignOpen.id)
        ref.current?.setValues({
            ...res.data,
            productionType: dict?.order_production_task_detail_production_type?.[res.data.productionType]
        })
    })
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
    return (
        <DrawerView
            width={700}
            title={'指派基地'}
            okButtonProps={{ value: '确定', loading }}
            onOk={submit}
            open={assignOpen.open}
            onClose={() => setAssignOpenOpen({ open: false })}
        >
            <FormRender ref={ref} schema={getSchema(produceModel)} widgets={{ TitleBar, tableDom }} watch={watch}></FormRender>
        </DrawerView>
    )
}
