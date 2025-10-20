import { getHvacList, receiveHvac, rejectHvac } from "@/api/consult/hvac"
import TableRender, { TableRefProps } from "@/components/table-render"
import { useBoolean } from "@/hooks"
import { Button, message, TableRowSelection } from "@shared/deps/antd"
import { useRef, useState } from "@shared/deps/react"
import { hvacTableColumn, formInputList } from '@shared/src/views/consult-hvac/config'
import { IHVACParam, IHVACTableItem } from '@shared/src/views/consult-hvac/interface'
import { useNavigate } from "react-router-dom"
import DetailDrawer from "./components/detail-drawer"
// import DetailDrawer from "./components/detail-drawer"
export default () => {
    const navigate: any = useNavigate()
    const formTable = useRef<TableRefProps>(null)
    const [open, modal] = useBoolean(false)
    const [state, setState] = useState({id: 0})
    const [selectedRowKeys, setSelectedRowKeys]= useState<React.Key[]>([])
    
    const handleReject = (id: number) => {
        rejectHvac({actionType:2, consultId: id})
    }
    
    const handleReceive = (list: React.Key[] | undefined) => {
        list && receiveHvac({ hvacDesignIdList: list }).then(res => {
            if (res.data) {
                message.success('接单成功')
            }
        })
    }
    
    const createActionRenderer = {
            view: {
                title: '查看',
                permission: 'view',
                func: (id: number, record: IHVACTableItem) => {
                    setState({ id: record.id })
                    modal.on()
                }
            },
            receive: {
                title: '接单',
                permission: 'receive',
                func: (id: number, record: IHVACTableItem) => {
                    setState({ id: record.id })
                    modal.on()
                }
            },
            approve: {
                title: '审批',
                permission: 'approve',
                func: (id: number, record: IHVACTableItem) => {}
            },
            
    };

    const actions = [
        {
            type: 'html',
            src: `${location.pathname.replaceAll('/admin', '')}/receive`,
            children: (
                selectedRowKeys?.length > 0 &&
                <Button type="primary" onClick={() => selectedRowKeys?.length<20? handleReceive(selectedRowKeys): message.warning('批量接单每次操作不能超过20条')}>
                    接单
                </Button>
            )
        }
    ]

    const onRequest = (values: Partial<IHVACParam>) => {
        return new Promise<{ records: Partial<IHVACTableItem>[]; total: number }>((resolve, reject) => {
            const { createdTime, ...rest } = values
            const [timeStart, timeEnd] = createdTime ?? []
            const params = {
                ...rest,
                createdTimeFrom: timeStart ? +new Date(timeStart + ' 00:00:00') : null,
                createdTimeEnd: timeEnd ? +new Date(timeEnd + '  23:59:59') : null,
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
				// 手工录入且审批未通过的需要禁用
				disabled: record.status !== 124
			}
		}
	}
    return (
        <>
            <TableRender
                ref={formTable}
                query={{ properties: formInputList() }}
                actions={actions}
                rowKey="id"
                columns={hvacTableColumn(createActionRenderer)}
                scroll={{ x: 2000 }}
                onRequest={onRequest}
                rowSelection={rowSelection}
            />
            {open && <DetailDrawer open={open} id={state.id} onClose={() => modal.off()} onReject={handleReject} onReceive={handleReceive}/>}
        </>
    )
}