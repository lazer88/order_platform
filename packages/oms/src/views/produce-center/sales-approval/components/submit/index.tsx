import DrawerView from '@/components/drawer'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
// import produceList from '../produceForm'
import { useBoolean } from '@/hooks'
import { Drawer, Form, message, Table } from '@shared/deps/antd'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { getSchema } from './config'
import CommonForm from '../commonForm'
import { getDetailForUpdate, getTabDetailInfo, produceSubmit, updateOrderProductionTask } from '@/api/produce-center/sales-approval'
import { useLocation } from 'react-router-dom'
import { DetailInfo } from '../../detail/interface'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { SetState } from 'ahooks/lib/useSetState'
import dayjs from '@shared/deps/dayjs'
type Props = {
    submitOpen: { open: boolean, id: number, orderType: number, isEdit: boolean }
    setSubmitOpen: SetState<{
        open: boolean;
        isEdit: boolean;
        id: number;
    }>
    updataPage: () => void
}
type TProductForm = {
    aaa: string
    produceModel?: number[]
} & WidgetProps

export default function submit(props: Props) {
    const { submitOpen, setSubmitOpen, updataPage } = props
    const [detailInfo, setDetailInfo] = useState<Partial<DetailInfo>>()

    // const { state }: { state: { id: number, orderType: number } } = useLocation()


    const ref = useRef<FormInstance>(null)

    const [loading, setLoading] = useBoolean(false)
    const submit = () => {
        // setLoading.on()
        ref?.current?.validateFields().then(async res => {
            console.log(res, submitOpen);
            let params: any = {
                ...res?.[1],
                id: submitOpen?.id,
            }
            if (submitOpen?.isEdit) {
                params.productionInformationList = [{
                    ...res?.[1]
                }]
            }
            console.log(params);
            let subRes: any = submitOpen?.isEdit ? await updateOrderProductionTask(params) : await produceSubmit(params)
            console.log(subRes);
            setSubmitOpen({ open: false })
            updataPage()
            message.success(`${submitOpen?.isEdit ? '修订' : '提交'}成功`)


        })
    }
    useEffect(() => {
        if (detailInfo && submitOpen.open) {
            console.log(detailInfo);
            ref.current?.setValues({
                commodityModel: detailInfo?.commodityModel,
                commodityCode: detailInfo?.commodityCode,
                productionCode: detailInfo?.productionCode ?? '--',
                1: {
                    productionNum: detailInfo?.commodityTotalQty,
                    deliveryTime: detailInfo?.deliveryTime ? dayjs(detailInfo?.deliveryTime) : null
                }
            })
        }
    }, [submitOpen.open, detailInfo])
    useEffect(() => {
        if (!submitOpen.open) {
            setLoading.off()
            ref?.current?.resetFields()
        }
        if (submitOpen.open) {
            if (submitOpen.isEdit) {
                getFormDataForUpdate()
            } else {
                getDetailInfo(submitOpen?.id)

            }

        }
    }, [submitOpen.open])
    const getDetailInfo = useMemoizedFn(async (id: number) => {
        let res = await getTabDetailInfo(id)
        // res.data.longTermDevCycle = 44
        // res.data.graphicAndTextDevCycle = 44
        // res.data.longTermProcurementCycle = 44
        // res.data.isBigMachineGroup = 1
        // res.data.compressorProcurementCycle = 44
        // res.data.shellProcurementCycle = 44
        // res.data.inverterProcurementCycle = 44
        // res.data.isCompressorStock = 0
        // console.log('gaogsgsadgsadg', res.data);
        setDetailInfo(res.data)
    })
    // 修改时获取回显数据
    const getFormDataForUpdate = useMemoizedFn(async () => {
        let res = await getDetailForUpdate(submitOpen.id)
        let { commodityCode, commodityModel, productionCode, productionInformation } = res.data ?? {}
        ref.current?.setValues({
            commodityModel,
            commodityCode,
            productionCode: productionCode ?? '--',
            1: {
                ...productionInformation,
                deliveryTime: productionInformation.deliveryTime ? dayjs(productionInformation.deliveryTime) : null
            }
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
    const produceList = (data: TProductForm) => {
        return (
            <div>
                <CommonForm formKey={1} orderType={submitOpen?.orderType}></CommonForm>
            </div>
        )
    }
    return (
        <DrawerView
            width={700}
            title={submitOpen?.isEdit ? '修订' : '下达生产任务'}
            okButtonProps={{ value: submitOpen?.isEdit ? '修订' : '提交', loading }}
            onOk={submit}
            open={submitOpen.open}
            onClose={() => setSubmitOpen({ open: false })}
        >
            <FormRender ref={ref} schema={getSchema(produceModel)} widgets={{ TitleBar, produceList }} watch={watch}></FormRender>
        </DrawerView>
    )
}
