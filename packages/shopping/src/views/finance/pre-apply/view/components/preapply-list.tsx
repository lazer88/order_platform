import modules from '../index.module.scss'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { PriceListProps } from "../interface"
import HeadForm from '@/components/header-form'
import { getSubmitFilter, getTabColumns, priceListFormHead } from '../config'
import { useCallback, useRef } from 'react'
import useMemoizedFn from 'ahooks/lib/useMemoizedFn'
import TableConfig from '@/components/table-config'
import { getBtnJurisdiction } from '@/utils'
import { message } from 'antd'
import { useSetState } from 'ahooks'
import CheckDrawer from '@/views/consult/consult-order/delivery/order-delivery/components/check-drawer'
import { IConsultFobListItem } from '@/interface/consult-order'
import { getSummary } from '../const'
import { useNavigate } from "react-router-dom"


export default (props: PriceListProps) => {
    const { dict, detail, rowSelect, querySelect, setQuerySelect, loading } = props
    const headFormRef = useRef<any>(null)
    const navigate: any = useNavigate()

    const [checkState, setCheckState] = useSetState<{
        open: boolean
        data: Pick<IConsultFobListItem, 'id' | 'consultType'> | undefined
    }>({
        open: false,
        data: undefined
    })

    const headFormSubmit = useMemoizedFn((e: { model: string, code: string }) => {
        getSubmitFilter({ item: rowSelect ?? [], params: e }).then((res) => {
            setQuerySelect?.(res)
        })
    })

    const headFormReset = useMemoizedFn(() => {
        headFormRef.current?.current.resetFields()
        setQuerySelect?.({ showQuery: false, rowList: [] })
    })

    const toNavigate = useMemoizedFn((val) => {
        if (val.type === 5) {
            navigate(toPath('/consult/consult-price/device/view'), {
                state: {
                    id: val.id,
                    status: 90,
                    type: 'inquiry',
                    tabName: 'device',
                }
            })
        } else {
            navigate(toPath('/consult/consult-second-order'), {
                state: {
                    id: val.id,
                    sysCRM: true,
                }
            })
        }
    })

    const columnsMerge = useCallback(() => {
        const param = {
            dict,
            detail,
            rowSelect,
            setCheckState,
            toNavigate
        }
        const columns = getTabColumns(param)

        return columns ?? []

    }, [detail, rowSelect, dict,])

    return <>
        <div className={modules.headForm}>
            <HeadForm
                key={1}
                schema={priceListFormHead}
                submit={(e: { model: string, code: string }) => {
                    headFormSubmit(e)
                }}
                reset={() => headFormReset()}
                ref={headFormRef}
                hasDivider={false}
                colon={false}
            ></HeadForm>
        </div>
        <TableConfig
            tableId={`pre-apply-${detail?.sceneType ?? ''}`}
            columns={columnsMerge()}
            virtual={rowSelect && rowSelect?.length > 20}
            dataSource={querySelect?.showQuery ? querySelect?.rowList : rowSelect}
            rowKey="key"
            rowSelection={undefined}
            pagination={false}
            style={{ marginBottom: '10px' }}
            loading={loading}
            scroll={{ y: window.innerHeight - 350 }}
            summary={(currentData, columns) => {
                return getSummary({ columns, currentData })
            }}
        />
        {/* 咨询单详情弹窗 */}
        <CheckDrawer
            onClose={() =>
                setCheckState({
                    open: false,
                    data: undefined
                })
            }
            data={checkState.data}
            open={checkState.open}
        ></CheckDrawer>
    </>
} 