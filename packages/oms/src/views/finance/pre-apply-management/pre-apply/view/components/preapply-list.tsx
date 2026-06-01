import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import modules from '../index.module.scss'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { PriceListProps } from "../interface"
import HeadForm from '@/components/header-form'
import { getSubmitFilter, getTabColumns, priceListFormHead } from '../config'
import { useCallback, useRef, useState } from 'react'
import useMemoizedFn from 'ahooks/lib/useMemoizedFn'
import TableConfig from '@/components/table-config'

import { getBtnJurisdiction } from '@/utils/common'
import { Button, Dropdown, message, Space } from 'antd'
import { useSetState } from 'ahooks'
import { getSummary } from '../const'
import { MyDrawerProps } from '@/views/consult/consult-order/futures'
import CheckDrawer from '@shared/src/views/consult/consult-order/futures/approval'
import { ModalData } from '@/views/finance/price-apply/components/interface'
import OperateModal from '@/views/finance/price-apply/components/operate-modal'
import { ModalTypeEnum } from '@/views/finance/price-list/modal-type.enum'
import { getPreMenuBtnList, menuBtnFillType, menuBtnType } from '../../approval/config'
import { getDisable, getEnable } from '@/api/finance/forecast/pre-apply'

export default (props: PriceListProps) => {
    const { dict, detail, rowSelect, querySelect, todoTask, setQuerySelect, updatePriceList, loading } = props
    const headFormRef = useRef<any>(null)
    const navigate: any = useNavigate()

    const [modalData, setModalData] = useSetState<ModalData>({
        visible: false,
        operateType: '',
        commodityId: 0,
        loading: false,
        failData: {
            title: '编辑保存失败',
            msg: '此价格申请单已不存在',
            warningMsg: '保存失败，请检查！',
            table: undefined
        }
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
    const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
        type: 1, // 1是查看，接单 2是审批 34是盾安的查看和审批
        state: { id: 0, showType: 'see', consultType: 0 },
        title: '查看咨询单',
        open: false,
        loading: false,
        width: 1200
    })

    const toNavigate = useMemoizedFn((val) => {
        if (val.type === 5) {
            navigate('/consult/consult-price/device/view', {
                state: {
                    id: val.id,
                    status: 90,
                    type: 'inquiry',
                    tabName: 'device',
                }
            })
        } else {
            navigate('/consult/erlei-order', {
                state: {
                    id: val.id,
                    sysCRM: true,
                }
            })
        }
    })

    const onClose = useMemoizedFn(() => {
        setModalData({ visible: false, operateType: '' })
    })

    const changeStatus = useMemoizedFn((val: boolean, record: any) => {
        if (val) {
            getEnable(record.id)
                .then(() => {
                    message.success('启用商品成功')
                    updatePriceList?.()
                })
                .catch(err => {
                    if (err.response?.data?.popupType == 2 || err.popupType == 2) {
                        setModalData({
                            visible: true,
                            operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
                            failData: {
                                title: '启用商品',
                                msg: err.response?.data?.msg || err?.msg
                            }
                        })
                    }
                })
        } else {
            getDisable(record.id)
                .then(() => {
                    message.success('禁用商品成功')
                    updatePriceList?.()
                })
                .catch(err => {
                    if (err.response?.data?.popupType == 2 || err.popupType == 2) {
                        setModalData({
                            visible: true,
                            operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
                            failData: {
                                title: '禁用商品',
                                msg: err.response?.data?.msg || err?.msg
                            }
                        })
                    }
                })
        }
    })

    const columnsMerge = useCallback(() => {
        const param = {
            dict,
            type: 'view',
            detail,
            rowSelect,
            changeStatus,
            toNavigate
        }
        console.log('000',param)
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
        {drawerConfig.open &&
            <CheckDrawer
                drawerConfig={drawerConfig}
                setDrawerConfig={setDrawerConfig}
                state={{ ...drawerConfig?.state }}
                getPageList={() => { }}
            ></CheckDrawer>
        }
        <OperateModal {...modalData} onClose={onClose} />
    </>
} 