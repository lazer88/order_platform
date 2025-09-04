import DrawerView from '@/components/drawer'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
// import produceList from '../produceForm'
import { useBoolean } from '@/hooks'
import { Button, Drawer, Form, message, Space, Spin, Table } from '@shared/deps/antd'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { getBaseSchema, getSchema } from './config'
import CommonForm from '../commonForm'
import { SetState } from '@shared/deps/ahooks'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { getDetailForSingleSubmit, getDetailForUpdate, produceSingleSubmit, updateOrderProductionTask } from '@/api/produce-center/sales-approval'
import ScrollBar from '@/components/scroll-bar'
import styles from './index.module.scss'
import { ColumnsType } from '@shared/deps/antd'
import { supportingColumns } from '../../detail/stock-detail/config'
import noData from '@/components/no-data'
import dayjs from '@shared/deps/dayjs'
type Props = {
    orderType: number
    openData: { open: boolean, id: number, isEdit: boolean, deliveryTime: number }
    setOpen: SetState<{
        open: boolean;
        isEdit: boolean;
        deliveryTime: number
        id: number;
    }>
    updataList: () => void
}
type TProductForm = {
    aaa: string
    produceModel?: number[]
} & WidgetProps

export default function submit(props: Props) {
    const { openData, setOpen, orderType, updataList } = props
    const ref1 = useRef<FormInstance>(null)
    const ref2 = useRef<FormInstance>(null)
    const [produceModelOptions, setProduceModelOptions] = useState<{ value: number, label: string }[]>([])
    const [loading, setLoading] = useBoolean(false)
    const [pageLoading, setPageLoading] = useBoolean(false)
    //用于判断修改时候，生产基地的控件是否可编辑
    const [issuanceStatusDisable, setIssuanceStatusDisable] = useState(false)
    const submit = () => {
        ref2?.current?.validateFields().then(async res => {
            setLoading.on()
            console.log(res, openData);
            let params: any = {
                id: openData?.id,
                taskDetailList: Object.values(res)?.filter((v: any) => v?.productionBatch)?.map((val: any, index) => ({
                    ...val,
                    commodityModel: produceModelOptions?.find(v => v.value === index)?.label
                }))
            }
            console.log(params);
            if (openData.isEdit) {
                params.productionInformationList = params.taskDetailList
            }
            try {
                let result = openData?.isEdit ? await updateOrderProductionTask(params) : await produceSingleSubmit(params)
                setLoading.off()
                message.success(`单机${openData?.isEdit ? '修订' : '提交'}成功`)
                setOpen({ open: false })
                updataList()
            } catch (error) {
                setLoading.off()
            }
        })
    }
    useEffect(() => {
        if (!openData.open) {
            setLoading.off()
            setPageLoading.off()
            ref1?.current?.resetFields()
            ref2?.current?.resetFields()
            setProduceModel([])
            setProduceModelOptions([])
        }
        if (openData.open) {
            if (openData.isEdit) {
                getFormDataForUpdate()
            } else {
                getBaseData()
            }
        }
    }, [openData.open])
    const getBaseData = useMemoizedFn(async () => {
        try {
            setPageLoading.on()
            setLoading.on()
            let res = await getDetailForSingleSubmit(openData.id)
            setLoading.off()
            setPageLoading.off()
            let { commodityModel, commodityCode, productionCode, commodityMatchingRelationList: tableData } = res.data ?? {}
            // let tableData = [{ singleModel: '测试型号1', num: 122, singleCode: 'xiaoleyi' }, { singleModel: '测试型号2', num: 1242, singleCode: 'xiaoleyi2' }]
            setProduceModelOptions(tableData?.map((v: { singleModel: string }, index: number) => ({ value: index, label: v.singleModel })))
            ref1?.current?.setValues({
                commodityModel,
                commodityCode,
                productionCode: productionCode ? productionCode : '--',
                tableData
            })
        } catch (error) {
            setPageLoading.off()
            setLoading.off()
            console.log('回显数据', error);

        }

    })
    // 修改时获取回显数据
    const getFormDataForUpdate = useMemoizedFn(async () => {
        let res = await getDetailForUpdate(openData.id)
        let { commodityCode, commodityModel, productionCode, commodityMatchingRelationList: tableData, productionInformationList } = res.data ?? {}
        let obj: Record<number, any> = {}
        let options = productionInformationList?.map((val: {
            issuanceStatus: number, commodityModel: string, deliveryTime: number
        }, index: number) => {
            obj[index] = {
                ...val,
                deliveryTime: val.deliveryTime ? dayjs(val.deliveryTime) : null
            }
            if (val.issuanceStatus != 202) {
                setIssuanceStatusDisable(true)
            }
            return {
                label: val.commodityModel,
                value: index
            }
        })
        setProduceModelOptions(options)
        ref2?.current?.setValues({
            produceModel: options?.map((v: { value: number }) => v.value),
            ...obj
        })
        setProduceModel(options?.map((v: { value: number }) => v.value))
        ref1?.current?.setValues({
            commodityModel,
            commodityCode,
            productionCode,
            tableData
        })
    })
    const tableDom = (params: any) => {
        console.log(params);

        return <>
            <Table style={{ overflow: 'hidden' }} pagination={false} columns={supportingColumns} dataSource={params?.value ?? []}></Table>
        </>
    }

    const [produceModel, setProduceModel] = useState([])
    const watch = {
        'produceModel': (e: any) => {
            console.log(e);
            setProduceModel(e)

        }
    }
    useEffect(() => {
        if (!openData.isEdit && openData.open) {
            let arr: { [x: number]: { deliveryTime: dayjs.Dayjs | null } } = {}
            produceModel?.map(v => {
                arr[v] = {
                    deliveryTime: openData?.deliveryTime ? dayjs(openData?.deliveryTime) : null
                }
            })
            console.log(arr);

            ref2?.current?.setValues(arr)
        }
    }, [produceModel])
    const produceList = (data: TProductForm) => {
        return (
            <div>
                {
                    produceModel?.map(v => {
                        return <div style={{ marginBottom: '30px' }}>
                            <div style={{ display: 'flex', marginBottom: '16px', fontSize: '14px', color: '#333' }}>
                                <span style={{ color: '#9D9D9D', fontWeight: 'bold', width: '95px', textAlign: 'right' }}>商品型号：</span>
                                <span style={{ color: '#666' }}>{produceModelOptions?.find(val => val.value == v)?.label}</span>
                            </div>
                            <CommonForm labelCol={5} isEdit={openData.isEdit} issuanceStatusDisable={issuanceStatusDisable} formKey={v} orderType={orderType}></CommonForm>
                        </div>
                    })
                }

            </div>
        )
    }
    return (
        <Drawer
            width={960}
            title={openData?.isEdit ? '修订' : '下达生产任务'}
            className={styles.drawer}
            bodyStyle={{ padding: '0 16px' }}
            footer={
                <Space style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button type="primary" ghost onClick={() => setOpen({ open: false })} >
                        取消
                    </Button>
                    <Button type="primary" onClick={() => submit()} loading={loading}>
                        {openData?.isEdit ? '修订' : '确定'}
                    </Button>
                </Space>
            }
            open={openData.open}
            onClose={() => setOpen({ open: false })}
        >
            <div className={styles.formDom}>
                <div style={{ marginRight: '5px', borderRight: '1px solid #ECEBF0' }}>
                    <ScrollBar style={{ height: `100%` }}>
                        <Spin spinning={pageLoading}>
                            <FormRender ref={ref1} style={{ paddingRight: '16px' }} schema={getBaseSchema()} widgets={{ TitleBar, tableDom }} ></FormRender>
                        </Spin>
                    </ScrollBar>
                </div>
                <div style={{ paddingLeft: '5px' }}>
                    <ScrollBar style={{ height: `100%` }}>
                        <Spin spinning={pageLoading}>
                            <FormRender ref={ref2} schema={getSchema(produceModel, produceModelOptions)} widgets={{ TitleBar, tableDom, produceList, noData }} watch={watch}></FormRender>
                        </Spin>
                    </ScrollBar>
                </div>

            </div>


        </Drawer>
    )
}
