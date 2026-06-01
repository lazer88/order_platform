import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useState, useRef, useContext, useMemo } from '@shared/deps/react'
import { message, Space, Table, Timeline } from '@shared/deps/antd'

import TitleBar from '@/components/title-bar'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import modules from './index.module.scss'
import { AContext } from '@/components/approval'
import { useBoolean } from '@/hooks'
import { useSetState } from '@shared/deps/ahooks'
import { todoTaskType } from '@/views/approval/finance-price-application/view/interface'
import dayjs from '@shared/deps/dayjs'
import { PContextProps } from './interface'
import { baseColumns, productColumns } from './config'
import { getCancelOrderInfo, orderCancelCompleteTask } from '@/api/order-management/cancel-order'
import { FormDatas } from '@/views/approval/order-info/view/approve/const'
import TableConfig from '@/components/table-config'
import NoData from '@/components/no-data'

interface Item {
    id: number
    commodityModel?: string
    commodityTotalQty?: number
    actualPrice?: number
    totalPrice?: number
    deliveryPeriod?: number
}

export default function index(props: Partial<PContextProps>) {
    const { onUpdateConfig } = props
    const navigate = useNavigate()
    const { pathname, state } = useLocation()

    const { taskId, toggle, onAsyncInit, onCancel, onParamsHandler, onSetApprovalState } = useContext(AContext)

    const formRef = useRef<FormInstance>(null)
    const [submitLoading, setSubmitLoading] = useState(false)
    const [submitBtn, setSubmitBtn] = useState(false)
    const [data, setData] = useState<any>({})
    const [todoTask, setTodoTask] = useSetState<Partial<todoTaskType>>({})

    // const [isSecondOrder, setIsSecondOrder] = useState<boolean>(pathname?.includes('second-order-management'))
    const orderId = state?.businessKey || state?.id

    useEffect(() => {
        const { processInstanceId } = state ?? {}
        if (orderId) {
            toggle?.()
            onAsyncInit?.()
                .then(taskInfo => {
                    const { taskKey } = taskInfo ?? {}
                    const params = taskKey
                        ? {
                            okButtonProps: {
                                onClick: onSubmit
                            },
                            cancelButtonProps: {
                                value: undefined
                            }
                        }
                        : {
                            okButtonProps: {
                                show: false
                            },
                            cancelButtonProps: {
                                value: '关闭'
                            }
                        }
                    onUpdateConfig?.(params)
                    getOrderApproveDetail(orderId)

                })
                .finally(() => { })
        }
    }, [])

    const onSubmit = async () => {

        console.log('干嘛', state);
        onParamsHandler?.().then(async params => {
            console.log(params);

            const obj = {
                cancelApplyId: orderId,
                taskHandleInfo: {
                    ...params,
                    businessDataJson: null
                }
            }
            onSetApprovalState?.({ submit: true })
            console.log(obj);
            orderCancelCompleteTask(obj)
                .then(() => {
                    message.success('审批成功')
                    onCancel?.()
                })
                .catch(() => {
                    onSetApprovalState?.({ submit: false })
                })
        })
    }
    const getOrderApproveDetail = (id: number) => {
        getCancelOrderInfo(id)
            .then((res: any) => {
                const { code, data } = res
                if (code === '00000') {
                    // data?.orderType == 4 && setIsSecondOrder(true)
                    data.orderInfoCancelProgressDTOList = data.orderInfoCancelProgressDTOList?.map((v: { content: string, createdTime: number }) => ({ ...v, children: dayjs(v.createdTime).format('YYYY-MM-DD HH:mm:ss') + ' ' + v.content }))
                    setData(data)
                }
            })
            .finally(toggle)
    }

    return (
        <div>
            <TitleBar label="基本信息" />
            <FormDatas columns={baseColumns(orderId)} datas={data} />

            <div style={{ marginTop: 16 }}>
                <TitleBar label="商品信息" />
                <TableConfig columns={productColumns()} dataSource={data.orderInfoCancelApplyDetailDTOList} pagination={false} scroll={{ x: 1830 }}></TableConfig>
            </div>
            <div style={{ marginTop: 16 }}>
                <TitleBar label="取消进度" />
                {data.orderInfoCancelProgressDTOList?.length ? <Timeline mode="left" style={{ marginLeft: '20px' }} items={data.orderInfoCancelProgressDTOList}></Timeline> : <NoData style={{ height: "150px" }}></NoData>}
            </div>
        </div>
    )
}
