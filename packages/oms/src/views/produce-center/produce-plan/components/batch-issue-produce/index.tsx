import Drawer from '@/components/drawer'
import { SetState } from '@shared/deps/ahooks'
import { Form, message, Table } from '@shared/deps/antd'
import React, { useEffect } from '@shared/deps/react'
import { getColumns } from './config'
import { ProduceTaskColumns } from '../../produceTask/interface'
import styles from './index.module.scss'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { batchProductionLineReach } from '@/api/produce-center/produce-plan'
import { useBoolean } from '@/hooks'
type Props = {
    updataPage: () => void
    openData: { rows: ProduceTaskColumns[], open: boolean }
    setOpenData: SetState<{
        open: boolean;
        rows: ProduceTaskColumns[];
    }>
}
type FormVal = {
    id: number
    planTime?: any
    ditto?: number[]
}
export default function index(props: Props) {
    let { openData, setOpenData, updataPage } = props
    console.log('openData', openData);

    const [loading, setLoading] = useBoolean(false)
    const [form] = Form.useForm()
    const submit = () => {
        console.log('提交');
        form.validateFields().then(async res => {
            console.log(res);
            let arr: FormVal[] = Array.from(Object.values(res))
            console.log(arr);
            let params = arr?.map((val, index) => {
                if (val?.ditto) {
                    let planTime = arr.slice(0, index).reverse()?.find(v => v.planTime)?.planTime
                    val.planTime = planTime
                }
                return val
            })
            console.log('params', params);
            try {
                setLoading.on()
                let result = await batchProductionLineReach(params)
                setLoading.off()
                message.success('批量操作成功')
                setOpenData({ open: false })
                updataPage()
            } catch (error) {
                setLoading.off()
            }
        })
    }
    const dittoChange = useMemoizedFn((value: any, index: number) => {
        console.log(value, index);
        let data = openData.rows
        data[index] = {
            ...data[index],
            planTimeRequire: !Boolean(value?.[0])
        }
        setOpenData({ rows: data })
        // 同时清除选中的日期
        form.setFieldValue([index, 'planTime'], null)
    })
    const planTimeChange = useMemoizedFn((value: any, index: number) => {
        console.log(value, index);
        let data = openData.rows
        data[index] = {
            ...data[index],
            planTimeRequire: false
        }
        setOpenData({ rows: data })
        form.setFieldValue([index, 'ditto'], null)

    })
    useEffect(() => {
        if (!openData.open) {
            form.resetFields()
        } else {
            form.setFieldsValue(openData?.rows?.map((v, i) => ({ ...v, productionType: v?.productionType?.toString(), ditto: i == 0 ? null : [1] })))
        }
    }, [openData.open])
    return (
        <Drawer width={1200} open={openData.open} okButtonProps={{ loading: loading }} onOk={submit} title='批量下达生产' onClose={() => setOpenData({ open: false })}>
            <Form form={form} >
                <Table className={styles.batchTable} columns={getColumns(planTimeChange, dittoChange)} dataSource={openData?.rows} pagination={false}></Table>
            </Form>
        </Drawer>
    )
}
