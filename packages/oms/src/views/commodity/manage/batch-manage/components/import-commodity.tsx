import { useEffect, useImperativeHandle, useMemo, useState } from '@shared/deps/react'
import { useUnmount } from '@shared/deps/ahooks'
import { useBoolean } from '@/hooks'
import { Table, Button, Typography } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import { showStringByLength } from '@/utils/common'
import useConfirmModal from '@/hooks/use-confirm-modal'
import Import from './import'
import { getListById } from '@/api/commodity/batch'

type IProps = {
    tableRef: any
    ids: number[]
    onChangeIds: Function
    onImportSuccess: Function
}

interface Item {
    commodityCode:  string
    commodityModel: string
    instruction: string
    middlePlatformCommodityId: number
}

const ImportCommodity: React.FC<IProps> = ({ tableRef, ids, onImportSuccess,onChangeIds }) => {
    const [modal, ModalDOM] = useConfirmModal()
    const [showLoading, loading] = useBoolean()
    const [tableData, setTableData] = useState< Item[]>([])
    const getPage = async (value:any) => {
        onImportSuccess(value)
        getListPage(value.middlePlatformCommodityIds)
    }

    const getListPage = (keys: number[]) => {
        loading.on()
        getListById(keys).then(res => {
            setTableData(res.data.concat(tableData))
            setSelectedRowKeys([])
        }).finally(() => {
            loading.off()
        })
    }
    useEffect(() => {
        onChangeIds(tableData.map(i => i.middlePlatformCommodityId))
    } ,[tableData.length])
    
    useEffect(() => {
        getListPage(ids)
    }, [])
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

    const columns: ColumnsType<Item> = [
        {
            title: '序号',
            dataIndex: 'id',
            align: 'center',
            render: (text: string, record: any, index: number) => {
                return index + 1
            }
        },
        {
            title: '操作',
            width: 90,
            render: (text: string, record: any) => {
                return <Typography.Link type='danger' onClick={()=>onDelete(record.middlePlatformCommodityId)}>删除</Typography.Link>
            }
        },
        {
            title: '型号',
            dataIndex: 'commodityModel',
        },
        {
            title: '商品编码',
            dataIndex: 'commodityCode',
            render: (text: string, record: any) => showStringByLength(text, 12)
        },
        {
            title: '说明',
            dataIndex: 'instruction'
        },
    ]

    useUnmount(() => {
        setSelectedRowKeys([])
    })
    const onDelete = (id: number) => {
        const newData = tableData.filter((i: Item) => id !== i.middlePlatformCommodityId)
        setTableData(newData)
    }
    const batchDel = () => {
        modal.open({
            title: '批量-删除确认',
            onCancel: () => modal.close(),
            num: selectedRowKeys.length,
            description: '批量删除',
            content: <div>删除后，数据不可恢复</div>,
            warningMsg: '请确认，是否继续？',
            footer: [
                {
                    key: 'submit',
                    type: 'default',
                    onClick: () => modal.close(),
                    btnText: '取消'
                },
                {
                    key: 'submit',
                    type: 'primary',
                    onClick: () => handleDel(),
                    btnText: '批量删除'
                }
            ]
        }
        )

    }
    const handleDel = () => {
        const newData = tableData.filter((i: Item) => !selectedRowKeys.includes(i.middlePlatformCommodityId))
        setTableData(newData)
        setSelectedRowKeys([])
        modal.close()
    }

    useImperativeHandle(tableRef, () => ({
        getData: () => {
            return tableData
        }
    }))
    return (
        <div>
            <Import onImportResults={(res) => getPage(res)} ids={tableData.map(i=> i.commodityCode)} />
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center',marginBottom: 16,marginTop: 24}}>
                <Button type='default' danger disabled={selectedRowKeys.length === 0} onClick={batchDel}>批量删除</Button>
                <div>
                    已选择 {selectedRowKeys.length} 项
                </div>
            </div>

            <Table
                loading={showLoading}
                virtual
                rowSelection={{
                    columnWidth: 50,
                    type: 'checkbox',
                    selectedRowKeys,
                    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
                        setSelectedRowKeys(selectedRowKeys)
                    }
                }}
                scroll={{ x: 1250, y: 800 }}
                columns={columns}
                rowKey="middlePlatformCommodityId"
                dataSource={tableData}
                pagination={false}
            />
            {ModalDOM}
        </div>
    )
}

export default ImportCommodity
