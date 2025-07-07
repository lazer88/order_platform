
import Drawer from '@/components/drawer'
import FormRender, { FormInstance, Schema } from "@/components/form-render"
import TitleBar from '@/components/title-bar'
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { SetState } from 'ahooks/lib/useSetState'
import dayjs from 'dayjs'
import React, { useEffect, useRef, useState } from 'react'
import { getSchema } from './config'
import CommonForm from './commonForm'
import { Form, message, Select } from 'antd'
import { getTaskDetailForSubmitGraphicFiles, submitGraphicFiles } from '@/api/produce-center/customized'
import { useBoolean } from '@/hooks'
const dict = await DictHandler(
    'order_type,order_production_task_detail_production_type,',
    {
        structure: ObjectMapStructure
    }
)

type Props = {
    updataPage: () => void
    openData: {
        id: number, machineType: number, open: boolean
    }
    setOpenData: SetState<{
        open: boolean;
        id: number;
        machineType: number
    }>
}
export default function index(props: Props) {
    let { openData, setOpenData, updataPage } = props
    const [produceModel, setProduceModel] = useState<{ commodityModel: string, productionTaskDetailId: number }[]>([])
    const [loading, setLoading] = useBoolean(false)
    const form = useRef<FormInstance>(null)

    console.log(openData);
    useEffect(() => {
        if (openData.open) {
            getProductData()
        } else {
            form?.current?.resetFields()
        }
    }, [openData.open])
    const getProductData = async () => {
        let res = await getTaskDetailForSubmitGraphicFiles(openData.id)
        console.log(res);
        setProduceModel(res.data?.taskDetailList ?? [])

    }
    const produceList = () => {
        return (
            <div>
                {
                    produceModel?.map(v => {
                        return <div>
                            <div style={{ marginBottom: '16px', fontSize: '14px', color: '#333' }}>
                                <span style={{ color: '#9D9D9D', fontWeight: 'bold' }}>商品型号：</span>
                                <span>{v?.commodityModel}</span>
                            </div>
                            <Form.Item name={[v.productionTaskDetailId, 'productionType']} label='生产类型'>
                                <Select placeholder="请选择" options={dict?.map?.order_production_task_detail_production_type ?? []}></Select>
                            </Form.Item>
                            <CommonForm formKey={v?.productionTaskDetailId} ></CommonForm>
                        </div>
                    })
                }

            </div>
        )
    }
    const submit = () => {
        form?.current?.validateFields().then(async res => {
            console.log(res);
            let params: any = {
                diffFileCode: res.diffFileCode,
                lubricatingOil: res.lubricatingOil,
                productionFileCode: res.productionFileCode,
                techServiceFileCode: res.techServiceFileCode,
                orderProductionTaskId: openData.id,
                taskDetailNonstandardCustomizedList: []
            }
            if (openData.machineType == 1) {
                let arr = produceModel?.map(v => {
                    console.log(res?.[v.productionTaskDetailId]);
                    return {
                        ...res?.[v.productionTaskDetailId],
                        productionTaskDetailId: v.productionTaskDetailId
                    }
                })
                params.taskDetailNonstandardCustomizedList = arr
            } else {
                params.taskDetailNonstandardCustomizedList = [{ ...res.productions, productionType: res.productionType, productionTaskDetailId: produceModel?.[0]?.productionTaskDetailId }]
            }
            console.log(params);
            try {
                setLoading.on()
                let result = await submitGraphicFiles(params)
                message.success('图纸文件提交成功！')
                setLoading.off()
                setOpenData({ open: false })
                updataPage()
            } catch (error) {
                setLoading.off()

            }

        })
    }
    return (
        <div>
            <Drawer width={580} title="图纸文件" open={openData.open} okButtonProps={{ loading }} onOk={submit} onClose={e => setOpenData({ open: false })}>
                <FormRender ref={form} schema={getSchema(openData.machineType)} widgets={{ produceList, CommonForm }}></FormRender>
            </Drawer>
        </div>
    )
}
