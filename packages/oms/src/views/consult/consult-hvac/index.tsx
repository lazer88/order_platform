import { exportHvac, getHvacList, receiveHvac, rejectHvac } from "@/api/consult/hvac"
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import TableRender, { TableRefProps } from "@/components/table-render"
import { useBoolean } from "@/hooks"
import { Button, Dropdown, message, Table, TableRowSelection } from "@shared/deps/antd"
import { useRef, useState } from "@shared/deps/react"
import { formInputList, hvacAdminTableColumn } from '@shared/src/views/consult-hvac/config'
import { IHVACParam, IHVACTableItem } from '@shared/src/views/consult-hvac/interface'
import DetailDrawer from "./components/detail-drawer"
import ApprovalDrawer from "./components/approval-drawer"
import { useDebounceFn, useSetState } from "@shared/deps/ahooks"
import dayjs from "@shared/deps/dayjs"
import { downloadFileFromStream } from "@/utils/common"
import useConfirmModal from "@/hooks/use-confirm-modal"

export default () => {
    const formTable = useRef<TableRefProps>(null)
    const [open, modal] = useBoolean(false)
    const [state, setState] = useState<{ id: number; type: string; processInstanceId?: string;  status?: number}>({ id: 0, type: '',processInstanceId : ''})
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
    const [selectedRows, setSelectedRows]= useState<IHVACTableItem[]>([])
    const [exportLoading, setExportLoading] = useState<boolean>(false)
    const [confirmModal, ModalDOM] = useConfirmModal()
    const handleReject = (values: any) => {
        rejectHvac({ actionType: 2, actionName: '驳回', ...values }).then(res => {
            if (res.data) {
                message.success('驳回成功')
                modal.off()
                formTable.current?.tableInit()
            }
        })
    }
    
    const handleReceive = (list: React.Key[] | number | undefined) => {
        const isNumber = typeof list == 'number'
        list && receiveHvac({ hvacDesignIdList: isNumber ? [list] : list }).then(res => {
            if (res.code == '00000') {
                if (res.data?.failConsultList?.length > 0) {
                    confirmModal.open({
                        title: `接单失败`,
                        width: 600,
                        description: `接单失败`,
                        content: <>以下咨询单接单失败</>,
                        warningMsg: '操作失败，请检查',
                        type: 'table',
                        tableContent: <Table
                            columns={[{
                                title: '序号',
                                render: (_, record: any, index: number) => index + 1
                            }, {
                                title: '咨询单号',
                                dataIndex: 'consultCode',
                                render: text => (text ? text : '--')

                            }, {
                                title: '失败原因',
                                dataIndex: 'failReason',
                            }]}
                            dataSource={res.data.failConsultList} pagination={false}></Table>,
                        footer: [
                            {
                                key: 'submit',
                                type: 'primary',
                                onClick: () => {
                                    modal.off()
                                    setSelectedRowKeys([])
                                    formTable.current?.tableInit()
                                    confirmModal.close()
                                },
                                btnText: '确定'
                            }]
                    })
                } else {
                    message.success('接单成功')
                    modal.off()
                    setSelectedRowKeys([])
                    formTable.current?.tableInit()
                }

            }
        })
    }
    
    const createActionRenderer = {
            view: {
                title: '查看',
                permission: 'view',
                func: (id: number, record: IHVACTableItem) => {
                    setState({ id: record.id, type: 'view',status: record.status,processInstanceId: record.processInstanceId })
                    modal.on()
                }
            },
            receive: {
                title: '接单',
                permission: 'receive',
                func: (id: number, record: IHVACTableItem) => {
                    setState({ id: record.id,type: 'view',status: record.status })
                    modal.on()
                }
            },
            approve: {
                title: '审批',
                permission: 'approve',
                func: (id: number, record: IHVACTableItem) => {
                    setState({ id: record.id, type: 'approval',processInstanceId: record.processInstanceId })
                    modal.on()
                }
            },
            
    };
    const { run: onExport } = useDebounceFn(
		(type) => {
            try {
                setExportLoading(true)
                const { getParams } = formTable.current ?? {}
                const { createdTime, applicationTime, updatedTime, page, size, ...rest } = getParams?.() || {}
                const [timeStart, timeEnd] = createdTime ?? []
                const params = {
                    ...rest,
                    createdTimeFrom: timeStart ? +new Date(timeStart) : null,
                    createdTimeEnd: timeEnd ? +new Date(timeEnd) : null,
                    updatedTimeFrom: updatedTime ? +new Date(updatedTime[0]) : null,
                    updatedTimeEnd: updatedTime ? +new Date(updatedTime[1]) : null,
                    applicationTimeFrom: applicationTime ? +new Date(applicationTime[0]) : null,
                    applicationTimeEnd: applicationTime? +new Date(applicationTime[1]) : null,
                }
				const param = {
					exportType: type,
					...(type == 1
						? {
								ids: selectedRowKeys
						  }
						: {
                            pageQuery: params
						  })
                }
                exportHvac(param)
					.then(res => {
						downloadFileFromStream(
							res.data,
							`暖通方案咨询单-导出-${type == 1 ? '已选择' : '全部'}-${dayjs().format(
								'YYYY-MM-DD-HHmm'
							)}.xlsx`
						)
						setTimeout(() => {
                            setExportLoading(false)
                        }, 1500)
					})
                    .finally(() => {
                        setSelectedRowKeys([])
						setExportLoading(false)
					})
            } catch (err) {
                console.log(err)
				message.error(`导出发生错误、请联系管理员`)
			}
		},
		{
			trailing: true,
			wait: 800
		}
	)
	const items = () => [
		{
			label: '已选择',
			key: 'item-1',
			onClick: () =>
				selectedRowKeys.length == 0 ? message.error('请选择需导出数据') : !exportLoading && onExport(1)
		}, // 菜单项务必填写 key
        {
            label: '全部', key: 'item-2', onClick: () => {
                !exportLoading && onExport(2)
            }
        }
	]

    const actions = [
        {
            type: 'primary',
            src: `${stripAdminPath(location.pathname)}/receive`,
            children: "接单",
            disabled: selectedRows.length == 0 || selectedRows.some(i => i.status != 124),
            onClick: () => selectedRowKeys?.length<20? handleReceive(selectedRowKeys): message.warning('批量接单每次操作不能超过20条')
        },
        {
				type: 'html',
				src: `${stripAdminPath(location.pathname)}/export`,
				children: (
					<Dropdown menu={{items: items() }} placement="bottom" arrow={{ pointAtCenter: true }}>
						<Button type="primary" loading={exportLoading?? false}>
							导出
						</Button>
					</Dropdown>
				)
            },
    ]

    const onRequest = (values: Partial<IHVACParam>) => {
        return new Promise<{ records: Partial<IHVACTableItem>[]; total: number }>((resolve, reject) => {
            const { createdTime, applicationTime, updatedTime, ...rest } = values
            const [timeStart, timeEnd] = createdTime ?? []
            const params = {
                ...rest,
                createdTimeFrom: timeStart ? +new Date(timeStart) : null,
                createdTimeEnd: timeEnd ? +new Date(timeEnd) : null,
                updatedTimeFrom: updatedTime ? +new Date(updatedTime[0]) : null,
                updatedTimeEnd: updatedTime ? +new Date(updatedTime[1]) : null,
                applicationTimeFrom: applicationTime ? +new Date(applicationTime[0]) : null,
                applicationTimeEnd: applicationTime? +new Date(applicationTime[1]) : null,
            }
            getHvacList(params)
                .then(({ data }) => {
                    resolve(data)
                })
                .catch(reject)
        })
    }
	const rowSelection: TableRowSelection<IHVACTableItem> = {
		columnWidth: 48,
		selectedRowKeys: selectedRowKeys,
		type: 'checkbox' as 'checkbox',
		onChange: (selectedRowKeys: React.Key[], selectedRows) => {
            setSelectedRowKeys(selectedRowKeys)
            setSelectedRows(selectedRows)
		},
		// getCheckboxProps: record => {
		// 	return {
		// 		// 无接单按钮的需要禁用
		// 		disabled: record.status !== 124
		// 	}
		// }
	}
    return (
        <>
            <TableRender
                ref={formTable}
                query={{ properties: formInputList(true) }}
                actions={actions}
                rowKey="id"
                columns={hvacAdminTableColumn(createActionRenderer)}
                scroll={{ x: 4400 }}
                onRequest={onRequest}
                rowSelection={rowSelection}
            />
            {ModalDOM}
            {open && state.type == 'view' && <DetailDrawer open={open} status={state.status} processInstanceId={state.processInstanceId} id={state.id} onClose={() => { modal.off() }} onReject={handleReject} onReceive={handleReceive} />}
            {open && state.type == 'approval' && <ApprovalDrawer open={open} processInstanceId={state.processInstanceId} id={state.id} onClose={() => { modal.off(); formTable.current?.tableInit()}} onSubmit={handleReceive}/>}
        </>
    )
}