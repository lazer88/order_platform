import HeaderForm from '@/components/header-form'
import { useEffect, useImperativeHandle, useMemo, useState } from '@shared/deps/react'
import { useResetState, useMount, useUnmount, useLocalStorageState } from '@shared/deps/ahooks'
import { useBoolean } from '@/hooks'
import { Table, Modal, Button, Space, Badge, Typography, Dropdown, Form, Select } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import { getDictInfo, showStringByLength } from '@/utils/common'
import useConfirmModal from '@/hooks/use-confirm-modal'
import { ConfirmProps } from '@/components/confirm-modal'
import { getCommodityTableData } from '@/api/commodity/batch'
const dict = await getDictInfo(
    'commodity_attribute,commodity_application_dimension',
    false,
    void 0
)
type IProps = {
    tableData: any
    tableRef: any
    ids: number[]
}

interface Item {
    category?: number
    commodityId: number
    commodityCode: string
    commodityModel: string
}

const UpdateMiddlePlatform: React.FC<IProps> = ({ tableData,tableRef, ids }) => {
    const [form] = Form.useForm()
    const [formValues, setFormValues] = useState<Item[]>()
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
    const [modal, ModalDOM] = useConfirmModal()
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
                    <span style={{ color: '#F03C3C' }}>*</span>属性
                </div>
            ),
            dataIndex: 'attribute',
            render: (text: string, record: any) => dict['commodity_attribute']?.find((i: any) => i.value == text)?.label
        },
        {
            title: (
                <div>
                    <span style={{ color: '#F03C3C' }}>*</span>应用维度
                </div>
            ),
            dataIndex: 'applicationDimension',
            align: 'center',
            render: (text: string, record: any) => dict['commodity_application_dimension'].find((i: any) => i.value == text)?.label
        },
        {
            title: '类目',
            width: 490,
            dataIndex: 'categoryPathName',
        },
        {
            title:'型号',
            width: 180,
            dataIndex: 'commodityModel',
        },
        {
            title: '商品编码',
            dataIndex: 'commodityCode',
            render: (text: string, record: any) => showStringByLength(text, 12)
        },
    ]
    
    useEffect(() => {
        getCommodityTableData(ids).then(res => {
            setFormValues(res.data)
        })
    }, [ids])
    const handleBatchItems = (obj: object) => {
        console.log(obj)
        setFormValues((prev) => {
            return prev?.map((item) => {
                return selectedRowKeys.includes(item.commodityId) ? { ...item, ...obj } : item
            })
        })
        modal.close()
    }
    const showConfirmModal = (ids: React.Key[], type: string) => {
        const modalOption:{ [key: string]: Omit<ConfirmProps, 'visible'> } = {
            dimension: {
                title: '批量-设置',
                description: '设置应用维度',
                content: <>已勾选商品将填入以下【应用维度】</>,
                warningMsg: '请确认，是否继续？',
                num: (ids as React.Key[]).length,
                errList: (
                    <Form form={form}>
                        <Form.Item
                            name={'dimension'}
                            label="应用维度"
                            rules={[
                                { required: true, message: '请选择应用维度' },
                                {
                                    validator: (_, value) => {
                                        if (!value || value == 2) {
                                            return Promise.resolve()
                                        }
                                        return Promise.reject(new Error('指定生产用编码只能单个设置'))
                                    }
                                }
                            ]}
                        >
                            <Select placeholder="请选择" options={dict['commodity_application_dimension']}></Select>
                        </Form.Item>
                    </Form>
                ),
                footer: [
                    {
                        key: 'back',
                        onClick: () => modal.close(),
                        ghost: true,
                        type: 'primary',
                        btnText: '取消'
                    },
                    {
                        key: 'submit',
                        type: 'primary',
                        onClick: () =>{
                            form.validateFields().then(res => {
                                handleBatchItems(
                                    { applicationDimension: res.dimension }
                                )
                            })

                            },
                        btnText: '批量填入'
                    }
                ]
            },
            nonstandard: {
                title: '批量-设置',
                description: '设置标品/非标',
                content: <>已勾选商品将填入以下【商品属性】</>,
                warningMsg: '请确认，是否继续？',
                num: (ids as React.Key[]).length,
                errList: (
                    <Form form={form} validateTrigger="onChange">
                        <Form.Item
                            name={'attribute'}
                            label="商品属性"
                            rules={[{ required: true, message: '请选择商品属性' }]}
                            validateTrigger="onChange"
                        >
                            <Select placeholder="请选择" options={dict['commodity_attribute']}></Select>
                        </Form.Item>
                    </Form>
                ),
                footer: [
                    {
                        key: 'back',
                        onClick: () => modal.close(),
                        ghost: true,
                        type: 'primary',
                        btnText: '取消'
                    },
                    {
                        key: 'submit',
                        type: 'primary',
                        onClick: () =>
                            handleBatchItems({ attribute: form.getFieldValue('attribute')}),
                        btnText: '批量填入'
                    }
                ]
            }
        }
        modal.open({
            ...modalOption[type],
            onCancel: () => modal.close()
        })
    }

    useImperativeHandle(tableRef, () => ({
        getInfoData: () => {
            return formValues
        }
    }))
    return (
        <div>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center',marginBottom: 16}}>
                <Dropdown
                    disabled={selectedRowKeys.length === 0}
                    menu={{
                        items: [{ title: '标品/非标', key: 'nonstandard' }, { title: '应用维度', key: 'dimension' }].map(o => ({
                            key: o.key,
                            label: (
                                <a onClick={() => showConfirmModal(selectedRowKeys, o.key)}>
                                    {o.title}
                                </a>
                            )
                        }))
                    }}
                    placement="bottomLeft"
                    arrow
                >
                    <Button disabled={selectedRowKeys.length === 0}  type="primary">批量设置</Button>
                </Dropdown>
                <div>
                    已选择 {selectedRowKeys.length} 项
                </div>
                </div>
            <Table
                scroll={{ x: 1250, y: 800 }}
                columns={columns}
                rowKey="commodityId"
                dataSource={formValues}
                virtual
                pagination={false}
                rowSelection={{
                    columnWidth:50,
                    selectedRowKeys,
                    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
                        setSelectedRowKeys(selectedRowKeys)
                    }
                }}
            />
            {ModalDOM}
        </div>
    )
}

export default UpdateMiddlePlatform
