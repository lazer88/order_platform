import { delHvac, getHvacList } from "@/api/consult/hvac"
import TableRender, { TableRefProps } from "@/components/table-render"
import { useBoolean } from "@/hooks"
import { Button } from "@shared/deps/antd"
import { useRef, useState } from "@shared/deps/react"
import { hvacTableColumn, formInputList } from '@shared/src/views/consult-hvac/config'
import { IHVACParam, IHVACTableItem } from '@shared/src/views/consult-hvac/interface'
import { useNavigate } from "react-router-dom"
import DetailDrawer from "./components/detail-drawer"
import { message } from "antd/lib"
export default () => {
    const navigate: any = useNavigate()
    const formTable = useRef<TableRefProps>(null)
    const [open, modal] = useBoolean(false)
    const [state, setState] = useState({id: 0})
    const onCreate = () => {
        navigate(`${location.pathname}/create`)
    }
    const navigateToEdit = (record: IHVACTableItem) => {
        navigate(`/consult/consult-hvac/edit`, { state: { id: record.id, status: record.status } })
    }
    const handleDel = (id: number) => {
        delHvac(id).then(res => {
            console.log(res)
            if (res.data) {
                message.success('删除成功')
                formTable.current?.tableInit()
            }
        })
    }
    const createActionRenderer =  {
            view: {
                title: '查看',
                permission: 'view',
                func: (id: number, record: IHVACTableItem) => {
                setState({ id: record.id })
                    modal.on()
                }
            },
            edit: {
                title: '编辑',
                permission: 'edit',
                func: (id: number, record: IHVACTableItem) => navigateToEdit(record)
            },
            del: {
                title: '删除',
                permission: 'delete',
                func: (id: number, record: IHVACTableItem) => handleDel(id)
            },
            change: {
                title: '修改后提交',
                permission: 'edit-submit',
                func: (id: number, record: IHVACTableItem) => navigateToEdit(record)
            },
            again: {
                title: '再次咨询',
                permission: 'consult-again',
                func: (id: number, record: IHVACTableItem) => navigateToEdit(record)
            },
            
    };
    const actions = [
        {
            type: 'html',
            src: `${location.pathname}/create`,
            children: (
                <Button type="primary" onClick={onCreate}>
                    新建咨询单
                </Button>
            )
        }
    ]
    // 新增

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
            />
            {open && <DetailDrawer open={open} id={state.id} onClose={() => modal.off()} />}
        </>
    )
}