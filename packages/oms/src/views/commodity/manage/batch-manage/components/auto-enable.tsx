import { ExclamationCircleFilled } from '@ant-design/icons';
import { Table, Modal, Button, Space, Badge, Typography, Radio, Switch, Alert } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import { getDictInfo, showStringByLength } from '@/utils/common'
import { useEffect, useImperativeHandle, useState } from '@shared/deps/react';
import { getAutoSetupData } from '@/api/commodity/batch';

type IProps = {
    tableRef: any
    ids: number[]
}

interface Item {
    applicationDimension: number
    attribute: number
    brand: string
    categoryBig: string
    categoryId: number
    categoryPathName: string
    commodityCode:string
    commodityId: number
    commodityModel:string
    mainPicture:string
    pictureSource: number
    series: string
    title: string
}

const AutoEnable: React.FC<IProps> = ({ tableRef, ids }) => {
    const [formValues, setFormValues] = useState<Item[]>()
    useEffect(() => {
        getAutoSetupData(ids).then(({data}:{data: Item[]}) => {
            setFormValues(data.map(i =>({...i, autoEnableShelf: 1}) ))
        })    
    }, [ids])

    const onChangeStatus = (value: boolean, id: number) => {
        setFormValues((prev: Item[] | undefined) => {
            return prev?.map((item) => {
                return id == item.commodityId? { ...item, autoEnableShelf: value? 1:0 } : item
            })
        })
    }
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
            title: (
                <div>
                    <span style={{ color: '#F03C3C' }}>*</span>自动启用上架
                </div>
            ),
            dataIndex: 'autoEnableShelf',
            align: 'center',
            render: (text: string, record: any) => {
                return (
                    <Space>
                        <Switch defaultChecked={true} onChange={(value: boolean)=>onChangeStatus(value, record.commodityId)}/>
                    </Space>
                )
            }
        },
        {
            title: '类目',
            width: 490,
            dataIndex: 'categoryPathName',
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
    ]

    useImperativeHandle(tableRef, () => ({
            getAutoData: () => {
                return formValues
            }
        }))
    return (
        <div>
            <Alert
                type="error"
                icon={<ExclamationCircleFilled />}
                style={{ marginBottom: 16 }} showIcon message={'请设置：以下商品具备【大小类系列、标品/非标、应用维度、生产信息、商品标题、主图】且【状态=未上架】时，是否自动启用上架'} />
            <Table
                virtual
                scroll={{ x: 1250 ,y: 600}}
                columns={columns}
                rowKey="commodityId"
                pagination={false}
                dataSource={formValues}
            />
        </div>
    )
}

export default AutoEnable
