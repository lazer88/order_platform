import { getHvacList, receiveHvac, rejectHvac } from "@/api/consult/hvac"
import TableRender, { TableRefProps } from "@/components/table-render"
import { useBoolean } from "@/hooks"
import { Button, message, TableRowSelection } from "@shared/deps/antd"
import { useRef, useState } from "@shared/deps/react"
import { hvacAdminTableCoulmn, formInputList } from '@shared/src/views/consult-hvac/config'
import { IHVACParam, IHVACTableItem } from '@shared/src/views/consult-hvac/interface'
import DetailDrawer from "./components/detail-drawer"
import ApprovalDrawer from "./components/approval-drawer"

export default () => {
    const formTable = useRef<TableRefProps>(null)
    const [open, modal] = useBoolean(false)
    const [state, setState] = useState<{ id: number; type: string; processInstanceId?: string;  status?: number}>({ id: 0, type: '',processInstanceId : ''})
    const [selectedRowKeys, setSelectedRowKeys]= useState<React.Key[]>([])
    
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
            if (res.data) {
                message.success('接单成功')
                modal.off()
                setSelectedRowKeys([])
                formTable.current?.tableInit()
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

    const actions = selectedRowKeys?.length > 0 ?[
        {
            type: 'primary',
            src: `${location.pathname.replaceAll('/admin', '')}/receive`,
            children: "接单",
            onClick: () => selectedRowKeys?.length<20? handleReceive(selectedRowKeys): message.warning('批量接单每次操作不能超过20条')
        }
    ]: []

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
		onChange: (selectedRowKeys: React.Key[]) => {
			setSelectedRowKeys(selectedRowKeys)
		},
		getCheckboxProps: record => {
			return {
				// 无接单按钮的需要禁用
				disabled: record.status !== 124
			}
		}
	}
    return (
        <>
            <TableRender
                ref={formTable}
                query={{ properties: formInputList(true) }}
                actions={actions}
                rowKey="id"
                columns={hvacAdminTableCoulmn(createActionRenderer)}
                scroll={{ x: 4200 }}
                onRequest={onRequest}
                rowSelection={rowSelection}
            />
            {open && state.type == 'view' && <DetailDrawer open={open} status={state.status} processInstanceId={state.processInstanceId} id={state.id} onClose={() => { modal.off() }} onReject={handleReject} onReceive={handleReceive} />}
            {open && state.type == 'approval' && <ApprovalDrawer open={open} processInstanceId={state.processInstanceId} id={state.id} onClose={() => { modal.off(); formTable.current?.tableInit()}} onSubmit={handleReceive}/>}
        </>
    )
}