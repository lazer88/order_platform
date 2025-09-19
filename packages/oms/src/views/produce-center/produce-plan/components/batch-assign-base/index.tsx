import Drawer from '@/components/drawer'
import { SetState } from '@shared/deps/ahooks'
import React, { useEffect } from '@shared/deps/react'
import styles from './index.module.scss'
import { getColumns } from './config'
import { ProduceTaskColumns } from '../../produceTask/interface'
import { useBoolean } from '@/hooks'
import { batchAssginBase } from '@/api/produce-center/produce-plan'
import { Form, message, Table } from '@shared/deps/antd'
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
    productionBase?: string
}
export default function index(props: Props) {
    let { openData, setOpenData, updataPage } = props
    const [form] = Form.useForm()
    const [loading, setLoading] = useBoolean(false)


    useEffect(() => {
        if (!openData.open) {
            form.resetFields()
        } else {
            form.setFieldsValue(openData?.rows?.map((v, i) => ({ ...v, productionBase: i === 0 ? null : 'same' })))
        }
    }, [openData.open])
    const submit = () => {
        console.log('提交');
        form.validateFields().then(async res => {
            let arr: FormVal[] = Array.from(Object.values(res))
            console.log(arr);
            let params = arr?.map((val, index) => {
                if (val?.productionBase === 'same') {
                    let productionBase = arr.slice(0, index).reverse()?.find(v => v.productionBase && v.productionBase !== 'same')?.productionBase
                    val.productionBase = productionBase
                }
                return val
            })
            console.log('params', params);
            // return
            try {
                setLoading.on()
                let result = await batchAssginBase(params)
                setLoading.off()
                message.success('批量操作成功')
                setOpenData({ open: false })
                updataPage()
            } catch (error) {
                setLoading.off()
            }
        })
    }
    return (
        <Drawer width={1200} title='批量指派基地' okButtonProps={{ loading: loading }} onOk={submit} open={openData.open} onClose={e => setOpenData({ open: false })}>
            <Form form={form}>
                <Table className={styles.batchTable} columns={getColumns()} dataSource={openData?.rows} pagination={false}></Table>
            </Form>
        </Drawer>
    )
}
