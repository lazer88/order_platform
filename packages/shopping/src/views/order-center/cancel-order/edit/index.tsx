import useLocation from '@/hooks/use-location'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { failureColumns, getSchema, goodsColumn } from './config'
import { Button, message, Space, Table } from '@shared/deps/antd'
import modules from './index.module.scss'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import reactBus from '@/utils/react-bus'
import ScrollBar from '@/components/scroll-bar'

import { getEditOrderDetail } from '@/api/order'
import { TProduct } from '../detail/interface'
import { deepCopy } from '@/utils/common'
import { cancelOrderSubmit, editCancelOrder, getCancelOrderInfo, getEditOrderInfoCancelApplyDetail } from '@/api/cancel-order'
import { useSelector } from 'react-redux'
import { CounterState } from '@/store'
import MyModal, { ModalState } from '../../order/components/my-modal'
import TableConfig from '@/components/table-config'
interface Params extends WidgetProps {
    value: any
}
export default function index() {
    const ref = useRef<FormInstance>(null)
    const { state }: {
        state: {
            status: number, applyCode: string, id: number, isEdit: boolean, processInstanceId: string, orderInfoCode: string
        }
    } = useLocation()
    const [detail, setDetail] = useState<any>()
    const { user } = useSelector((store: { counter: CounterState }) => store.counter)
    const [modal_obj, setModal_obj] = useSetState<ModalState>({
        title: '标题',
        open: false,
        loading: false,
        contTxt: undefined,
        children: <></>
    }) // 提交错误后的提示弹窗
    useEffect(() => {
        console.log(state);
        if (state?.isEdit) {
            getOrderInfoCancelApplyDetail()
        } else {
            getOrderInfo()
        }
    }, [])
    const commodityList = (params: Params) => {
        console.log(params);
        let { addons, value: orderInfoLineList, onChange } = params

        const removeCommodity = (e: TProduct, index: number) => {
            console.log('移除商品e', e, index, detail);
            if (orderInfoLineList?.length == 1) {
                message.warning('至少保留一个商品')
                return
            }
            let list = deepCopy(orderInfoLineList)
            list.splice(index, 1)
            onChange(list)
        }

        return <TableConfig columns={goodsColumn(removeCommodity)} pagination={false} rowKey={record => record.id!} scroll={{ x: 2500 }} dataSource={orderInfoLineList}>商品列表</TableConfig>
    }
    // 修改取消申请回显
    const getOrderInfoCancelApplyDetail = useMemoizedFn(async () => {
        let { data } = await getEditOrderInfoCancelApplyDetail({ applyCode: state?.applyCode, status: state?.status })
        setDetail(data.orderInfoCancelApplyDetailDTOList)
        ref?.current?.setValues({
            creator: data?.createdByName,
            reason: data.reason,
            commodityList: data?.orderInfoCancelApplyDetailDTOList?.map((v: { applyCancelQty: number }) => ({ ...v, cancelQty: v.applyCancelQty })),
            file: [data.orderFileDTO]
        })
    })
    // 取消申请详情
    const getOrderInfo = useMemoizedFn(async () => {
        let { data } = await getCancelOrderInfo(state.id)
        setDetail(data.orderInfoCancelApplyDetailDTOList)
        ref?.current?.setValues({
            creator: user?.nickname,
            commodityList: data?.orderInfoCancelApplyDetailDTOList
        })
    })
    const submit = useMemoizedFn(() => {
        console.log('提交');
        ref?.current?.validateFields().then(async res => {
            console.log(res);
            let params = {
                orderInfoId: state?.id,
                orderInfoCode: state?.orderInfoCode,
                orderInfoCancelApplyId: state?.id,
                reason: res.reason,
                orderFileDTO: res.file?.map((v: {
                    ossUrl?: string, name?: string; fileName?: string, src?: string; size?: number, id?: number
                }) => ({ name: v.name || v?.fileName, ossUrl: v.src || v?.ossUrl, size: v.size, id: v?.id }))?.[0],
                orderInfoLineDTOList: res?.commodityList?.map((val: {
                    orderInfoLineCode: any, orderInfoLineId: any
                }) => ({ ...val, id: val.orderInfoLineId, code: val?.orderInfoLineCode }))
            }
            let data
            if (state?.isEdit) {
                let result = await editCancelOrder(params)
                data = result.data
            } else {
                let result = await cancelOrderSubmit(params)
                data = result.data
            }
            if (data?.errorMessage) {
                return setModal_obj({
                    open: true,
                    loading: false,
                    width: 400,
                    title: '操作失败',
                    closeButtonProps: { show: false, },
                    okButtonProps: { show: true, value: '确定' },
                    onOk: () => setModal_obj({ open: false }),
                    contTxt: {
                        title: `${state?.isEdit ? '修改' : '提交'}失败`,
                        txt: data?.errorMessage,
                        warn: '无法操作，请进行检查！',
                    }
                })
            } else if (data?.resultDTOList?.length) {
                return setModal_obj({
                    open: true,
                    loading: false,
                    width: 720,
                    title: `操作失败`,
                    closeButtonProps: { show: false, },
                    okButtonProps: { show: true, value: '确定' },
                    onOk: () => setModal_obj({ open: false }),
                    contTxt: {
                        txt: `提交失败`,
                        warn: '以下订单明细行不能进行取消，请调整后再提交！',
                        list: data.resultDTOList ?? [],
                        columns: failureColumns
                    }
                })
            }
            message.success(`订单取消申请${state.isEdit ? '修改' : '提交'}成功`)
            closePage()

        })
    })
    const closePage = useMemoizedFn(() => {
        reactBus.$emit('closeCurrentPage')
    })
    return (
        <div style={{ position: 'relative' }}>
            <ScrollBar style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 208px)' }}>
                <FormRender ref={ref} schema={getSchema()} widgets={{ commodityList }}></FormRender>
            </ScrollBar>

            <div className={modules['submit-box']}>
                <Space>
                    <Button onClick={closePage}>取消</Button>
                    <Button
                        type="primary"
                        style={{ width: '120px' }}
                        onClick={e => submit()}
                    >
                        提交
                    </Button>
                </Space>
            </div>
            <MyModal
                onCancel={() => {
                    setModal_obj({ open: false })
                }}
                closable
                width={360}
                {...modal_obj} />
        </div>
    )
}
