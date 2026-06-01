import useNavigate from '@/hooks/use-navigate'
import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import TableRender, { TableRefProps } from '@/components/table-render'
import { properties, getColumns, pagination } from './config'
import { Item } from './interface'
import { getAdvanceIssuePage, setIssueStatus, updateAdvanceReleaseNormalDelivery } from '@/api/order-management/advance-issue'
import { Button, message, Space, TableRowSelection } from '@shared/deps/antd'
import AsyncButton from '@shared/src/components/async-button'
import { useMemoizedFn, useSetState } from 'ahooks'
import ResultModal, { ModalState } from '@/views/auth-management/common-components/result-modal'

import { getBtnJurisdiction } from '@/utils/common'

import { getTreesFromUsageScenario } from '@/api/order-management/shipment-tracking'
const ISSUETYPE = {
    ADVANCE_ISSUE: 1,
    ADVANCE_ISSUE_NO_SEND: 2,
}
const Index: React.FC = () => {
    const form = useRef<TableRefProps>(null)
    const navigate = useNavigate()

    const [tableSelectedRowKeys, setTableSelectedRowKeys] = useState<React.Key[]>([])
    const [tableSelectedRows, setTableSelectedRows] = useState<Item[]>([])
    const [modal_obj, setModal_obj] = useSetState<ModalState>({
        title: '提交失败',
        open: false,
        closeButtonProps: { show: false },
        loading: false,
        tips: false,
        contTxt: undefined,
        children: <></>
    })

    const onRequest = (values: Partial<{ issueTime?: number[], planItemCreatedTime?: number[] }>) => {
        return new Promise<{ records: Partial<Item>[]; total: number }>((resolve, reject) => {
            console.log(values);

            const { issueTime, planItemCreatedTime, ...rest } = values
            const [issueTimeStart, issueTimeEnd] = issueTime ?? []
            const [planItemCreatedTimeStart, planItemCreatedTimeEnd] = planItemCreatedTime ?? []
            const params = {
                ...rest,
                issueTimeStart: issueTimeStart ? new Date(issueTimeStart) : null,
                issueTimeEnd: issueTimeEnd ? new Date(issueTimeEnd) : null,
                planItemCreatedTimeStart: planItemCreatedTimeStart ? new Date(planItemCreatedTimeStart) : null,
                planItemCreatedTimeEnd: planItemCreatedTimeEnd ? new Date(planItemCreatedTimeEnd) : null,
            }
            getAdvanceIssuePage(params)
                .then(({ data }) => {
                    resolve(data)
                })
                .catch(reject)
        })
    }
    const actions = useMemo(() => {
        return [
            ...(tableSelectedRowKeys.length > 0
                ? [
                    {
                        type: 'html',
                        children: (
                            <Space
                            >
                                {getBtnJurisdiction('/order-management/advance-issue/issue-normal-send') && <AsyncButton type='primary' onClick={async () => { await setAdvanceIssue(ISSUETYPE.ADVANCE_ISSUE) }}>设为提前下达正常发货</AsyncButton>}
                                {getBtnJurisdiction('/order-management/advance-issue/issue-stop-send') && <AsyncButton type='primary' onClick={async () => { await setAdvanceIssue(ISSUETYPE.ADVANCE_ISSUE_NO_SEND) }}>设为提前下达暂不发货</AsyncButton>}
                                {(tableSelectedRows?.findIndex(v => v?.issueStatusName == '已下达' && v?.issueTypeName == '提前下达暂不发货') > -1 && getBtnJurisdiction('/order-management/advance-issue/change-issue-normal')) && <AsyncButton type="primary" onClick={async () => { await changeAdvanceIssue() }} >更改提前下达正常发货</AsyncButton>}
                            </Space>
                        )
                    }
                ]
                : [])
        ]
    }, [tableSelectedRowKeys])
    // 设置提前下达
    const setAdvanceIssue = useMemoizedFn(async (type: number) => {
        return new Promise<void>(resolve => {
            setIssueStatus({
                issueType: type,
                orderDeliveryPlanItemDTOList: tableSelectedRows?.map(v => {
                    return { id: v.id }
                })
            }).then(res => {
                console.log('结果', res);
                if (res.data?.failedApplyList?.length) {
                    setModal_obj({
                        open: true,
                        contTxt: {
                            warn: '以下发货计划明细行不能进行提前下达，请移除后再提交',
                            list: res.data?.failedApplyList ?? [],
                            columns: [
                                { dataIndex: 'orderDeliveryPlanItemCode', title: '发货计划明细行行号', width: '200px' },
                                {
                                    dataIndex: 'msg',
                                    title: '错误原因描述',
                                    width: '200px',
                                    ellipsis: { showTitle: true }
                                }
                            ]
                        }
                    })
                    return
                }
                message.success('操作成功！')
                form?.current?.tableInit()

            }).finally(() => {
                resolve()
            })
        })
    })
    // 更改提前下达正常发货
    const changeAdvanceIssue = useMemoizedFn(async () => {
        return new Promise<void>(resolve => {
            updateAdvanceReleaseNormalDelivery(tableSelectedRows?.filter(v => v?.issueStatusName == '已下达' && v?.issueTypeName == '提前下达暂不发货')).then(res => {
                console.log(res);
                if (res.data?.data?.filter((v: { reason: any }) => v.reason)?.length) {
                    setModal_obj({
                        open: true,
                        contTxt: {
                            warn: '以下ERP单号不能更改，请移除后再提交',
                            list: res.data?.data ?? [],
                            columns: [
                                { dataIndex: 'erpOrderCode', title: 'ERP单号', width: '200px' },
                                {
                                    dataIndex: 'reason',
                                    title: '错误原因描述',
                                    width: '200px',
                                    ellipsis: { showTitle: true }
                                }
                            ]
                        }
                    })
                    return
                }
                message.success('操作成功！')
                form?.current?.tableInit()
            }).finally(() => {
                resolve()
            })
        })
    })

    const rowSelection: TableRowSelection<Item> = {
        columnWidth: 48,
        selectedRowKeys: tableSelectedRowKeys,
        type: 'checkbox' as 'checkbox',
        onChange: (selectedRowKeys: React.Key[], selectedRows: Item[]) => {
            console.log(selectedRowKeys, selectedRows);

            setTableSelectedRowKeys(selectedRowKeys)
            setTableSelectedRows(selectedRows)
            console.log('tableSelect', selectedRowKeys, selectedRows)
        },
    }
    return (
        <>
            <TableRender
                // rowKey={record => record?.orderDeliveryInfoId}
                actions={actions}
                rowSelection={rowSelection}
                ref={form}
                query={{ properties }}
                onQueryChange={() => {
                    setTableSelectedRowKeys([])
                    setTableSelectedRows([])
                }}
                columns={getColumns(navigate)}
                scroll={{ x: 2500 }}
                onRequest={onRequest} />
            <ResultModal
                onOk={() => {
                    setModal_obj({ open: false })
                }}
                onCancel={() => {
                    setModal_obj({ open: false })
                }}
                closable
                width={560}
                footer={modal_obj.footer}
                {...modal_obj}
            >
                {modal_obj.children}
            </ResultModal>
        </>

    )
}

export default Index
