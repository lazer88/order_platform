import DrawerView from '@/components/drawer'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
// import produceList from '../produceForm'
import { useBoolean } from '@/hooks'
import { Drawer, Form, message, Table } from '@shared/deps/antd'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { getSchema } from './config'
import { SetState } from 'ahooks/lib/useSetState'
import { getProductionLineView, productionLineReach } from '@/api/produce-center/produce-plan'
import { useMemoizedFn } from '@shared/deps/ahooks'
// import CommonForm from '../commonForm'
type Props = {
    issueOpen: {
        open: boolean;
        id: number;
    }
    setIssueOpen: SetState<{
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
    const { issueOpen, setIssueOpen, updataPage } = props
    const ref = useRef<FormInstance>(null)

    const [loading, setLoading] = useBoolean(false)
    const submit = () => {
        ref?.current?.validateFields().then(async res => {
            console.log(res);
            setLoading.on()

            let params = {
                id: issueOpen.id,
                designatedBase: res.designatedBase,
                planTime: res.planTime,
                productionCode: res.productionCode,
                productionFileCode: res.productionFileCode,
                productionType: res.productionType
            }
            try {
                let result = await productionLineReach(params)
                setLoading.off()
                message.success('下达产线提交成功')
                updataPage()
                setIssueOpen({
                    open: false
                })
            } catch (error) {
                setLoading.off()

            }
        })
    }
    useEffect(() => {
        if (!issueOpen.open) {
            setLoading.off()
            ref.current?.resetFields()
        } else {
            getFromBaseData()
        }
    }, [issueOpen.open])
    const getFromBaseData = useMemoizedFn(async () => {
        let res = await getProductionLineView(issueOpen.id)
        ref?.current?.setValues({
            ...res.data,
            productionType: res.data.productionType?.toString()
        })
        console.log(res.data.productionType?.toString());
        let setDisable = true
        if (!res.data.productionType?.toString()) {
            setDisable = false
        }
        ref?.current?.setSchemaByPath('productionType', {
            disabled: setDisable
        })
    })
    const tableDom = () => {
        return <Table></Table>
    }
    return (
        <DrawerView
            width={700}
            title={'下达生产'}
            okButtonProps={{ value: '确定', loading }}
            onOk={submit}
            open={issueOpen.open}
            onClose={() => setIssueOpen({ open: false })}
        >
            <FormRender ref={ref} schema={getSchema()} widgets={{ TitleBar, tableDom }} ></FormRender>
        </DrawerView>
    )
}
