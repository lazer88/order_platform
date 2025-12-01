import { useEffect, useState, useRef, useContext, useMemo } from '@shared/deps/react'
import { message, Space, Table, Timeline } from '@shared/deps/antd'
import { useNavigate, useLocation } from 'react-router-dom'
import TitleBar from '@/components/title-bar'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import modules from './index.module.scss'
import { AContext } from '@/components/approval'
import { setUserTaskComplete } from '@/api/approval'
import { useBoolean } from '@/hooks'
import { ObjectMapStructure, getDictDetails } from '@/utils/dict.handler'
import { getOrderList, orderApproveDetail, queryTaskFormFieldPermission } from '@/api/order'
import { useSetState } from '@shared/deps/ahooks'
import { todoTaskType } from '@/views/approval/finance-price-application/view/interface'
import dayjs from '@shared/deps/dayjs'
import { PContextProps } from './interface'
import { FormDatas } from '../../order/approve/const'
import { baseColumns, productColumns } from './config'
import { getOrderInfoCancelApplyDetail, orderCancelCompleteTask } from '@/api/cancel-order'
import TableConfig from '@/components/table-config'
// import Timeline from './timeline'
import NoData from '@/components/no-data'

interface Item {
    id: number
    commodityModel?: string
    commodityTotalQty?: number
    actualPrice?: number
    totalPrice?: number
    deliveryPeriod?: number
}
const dict = await getDictDetails(`finance_invoice_type,order_trade_bill_trade_status`, false, ObjectMapStructure)

export default function index(props: Partial<PContextProps>) {
    const { onUpdateConfig } = props
    const navigate = useNavigate()
    const { pathname, state } = useLocation()

    const { taskId, toggle, onAsyncInit, onCancel, getApprovalParams, setApprovalState } = useContext(AContext)

    const [data, setData] = useState<any>({})


    // const [isSecondOrder, setIsSecondOrder] = useState<boolean>(pathname?.includes('second-order-management'))
    const cancelApplyId = state?.businessKey || state?.id

    useEffect(() => {
        const { processInstanceId } = state ?? {}
        if (cancelApplyId) {
            if (processInstanceId) {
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
                        getOrderApproveDetail(cancelApplyId)
                    })
                    .finally(() => { })
            } else {
                getOrderApproveDetail(cancelApplyId)
                toggle?.()

            }

        }
    }, [])
    const onSubmit = async () => {
        getApprovalParams?.().then(async params => {
            const obj = {
                cancelApplyId: cancelApplyId,
                taskHandleInfo: {
                    ...params,
                    businessDataJson: null
                }
            }
            setApprovalState?.({ submit: true })
            orderCancelCompleteTask(obj)
                .then(() => {
                    message.success('审批成功')
                    onCancel?.()
                })
                .catch(() => {
                    setApprovalState?.({ submit: false })
                })
        })
    }
    const getOrderApproveDetail = (id: number) => {
        getOrderInfoCancelApplyDetail(id)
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
            <FormDatas columns={baseColumns()} datas={data} />

            <div style={{ marginTop: 16 }}>
                <TitleBar label="商品明细" />
                <TableConfig columns={productColumns()} dataSource={data?.orderInfoCancelApplyDetailDTOList} pagination={false} scroll={{ x: 1830 }}></TableConfig>
            </div>

            <div style={{ marginTop: 16 }}>
                <TitleBar label="取消进度" />
                {data?.orderInfoCancelProgressDTOList?.length ? <Timeline style={{ marginLeft: '20px' }} items={data?.orderInfoCancelProgressDTOList} ></Timeline> : <NoData style={{ height: "150px" }}></NoData>}
            </div>
        </div>
    )
}
