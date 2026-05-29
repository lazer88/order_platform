import { delHvac, getHvacList, batchHvacEvaluation, singleHvacEvaluation } from "@/api/consult/hvac"
import { BASE_PATH, toPath, stripPath } from '@/const'
import TableRender, { TableRefProps } from "@/components/table-render"
import { useBoolean } from "@/hooks"
import { Button } from "@shared/deps/antd"
import { useMemoizedFn } from '@shared/deps/ahooks'
import { useRef, useState, type Key } from "@shared/deps/react"
import { hvacTableColumn, formInputList } from '@shared/src/views/consult-hvac/config'
import { IHVACParam, IHVACTableItem } from '@shared/src/views/consult-hvac/interface'
import { useNavigate } from "react-router-dom"
import DetailDrawer from "./components/detail-drawer"
import EvaluationModal from './components/evaluation-modal'
import { message } from "antd/lib"
export default () => {
    const navigate: any = useNavigate()
    const formTable = useRef<TableRefProps>(null)
    const [open, modal] = useBoolean(false)
    const [state, setState] = useState({id: 0})
    const [selectedData, setSelectedData] = useState<{ selectedRowKeys: Key[]; selectedRows: IHVACTableItem[] }>({ selectedRowKeys: [], selectedRows: [] })
    const [evaluationVisible, setEvaluationVisible] = useState(false)
    const [evaluationMode, setEvaluationMode] = useState<'single' | 'batch'>('single')
    const [evaluationRows, setEvaluationRows] = useState<IHVACTableItem[]>([])
    
    const onCreate = () => {
        navigate(`${location.pathname}/create`)
    }
    const navigateToEdit = (record: IHVACTableItem) => {
        navigate(toPath('/consult/consult-hvac/edit'), { state: { id: record.id, status: record.status } })
    }
    const handleDel = (id: number) => {
        delHvac(id).then(res => {
            if (res.data) {
                message.success('删除成功')
                formTable.current?.tableInit()
            }
        })
    }
    const openEvaluationModal = useMemoizedFn((mode: 'single' | 'batch', record?: IHVACTableItem) => {
        const availableBatchRows = selectedData.selectedRows.filter(item => item?.statusActionList?.includes('服务评价'))
        if (mode === 'single') {
            setEvaluationRows(record ? [record] : [])
        } else {
            setEvaluationRows(availableBatchRows)
        }
        setEvaluationMode(mode)
        setEvaluationVisible(true)
    })

    const handleEvaluationConfirm = useMemoizedFn((value: any) => {
        return new Promise<boolean>(resolve => {
            const request = evaluationMode === 'single' ? singleHvacEvaluation(value) : batchHvacEvaluation(value)
            request.then(({ data }) => {
            if (data) {
                message.success('评价成功')
                if (evaluationMode === 'single') {
                    resolve(true)
                    formTable.current?.tableInit()
                } else {
                    setSelectedData({ selectedRowKeys: [], selectedRows: [] })
                    formTable.current?.tableInit()
                }
                setEvaluationRows([])
            }
            })
        })
    })

    const onRowSelect = useMemoizedFn((selectedRowKeys: React.Key[], selectedRows: IHVACTableItem[]) => {
        setSelectedData({ selectedRowKeys, selectedRows })
    })
    const selectedEvaluationRows = selectedData.selectedRows.filter(item => item?.statusActionList?.includes('服务评价'))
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
            evaluate: {
                title: '服务评价',
                permission: 'hvac-evaluate',
                func: (id: number, record: IHVACTableItem) => openEvaluationModal('single', record)
            }
    };
    const actions = [
        {
            type: 'html',
            children: <Button type="primary" onClick={() => onCreate()}>新建咨询单</Button>
        },
        selectedEvaluationRows.length > 0 ? {
            type: 'html',
            src: `/consult/consult-hvac/batch-hvac-evaluate`,
            children: (
                <Button type="primary" onClick={() => openEvaluationModal('batch')}>
                    批量服务评价
                </Button>
            )
        } : null
    ].filter(Boolean)
    // 新增

    const onRequest = (values: Partial<IHVACParam>) => {
        return new Promise<{ records: Partial<IHVACTableItem>[]; total: number }>((resolve, reject) => {
            const { createdTime, ...rest } = values
            const [timeStart, timeEnd] = createdTime ?? []
            const params = {
                ...rest,
                createdTimeFrom: timeStart ? +new Date(timeStart) : null,
                createdTimeEnd: timeEnd ? +new Date(timeEnd) : null,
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
                scroll={{ x: 2100 }}
                onRequest={onRequest}
                rowSelection={{ type: 'checkbox', selectedRowKeys: selectedData.selectedRowKeys, onChange: onRowSelect }}
                onQueryChange={() => setSelectedData({ selectedRowKeys: [], selectedRows: [] })}
            />
            {open && <DetailDrawer open={open} id={state.id} onClose={() => modal.off()}/>}
            <EvaluationModal
                visible={evaluationVisible}
                title={evaluationMode === 'batch' ? '批量服务评价' : '服务评价'}
                mode={evaluationMode}
                rows={evaluationRows}
                onCancel={() => setEvaluationVisible(false)}
                onConfirm={handleEvaluationConfirm}
            />
        </>
    )
}