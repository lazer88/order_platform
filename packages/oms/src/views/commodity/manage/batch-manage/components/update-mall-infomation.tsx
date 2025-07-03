import { useEffect, useImperativeHandle, useMemo, useRef, useState } from '@shared/deps/react'
import { FormInstance } from '@shared/deps/form-render'
import { Table, Modal, Button, Image, Badge, Typography, Dropdown, Form, Select, MenuProps } from '@shared/deps/antd'
import type { ColumnsType } from 'antd/es/table'
import Drawer from '@/components/drawer'
import noPicturePng from '@/assets/images/icons/noPicturePng.png'
import { getDictInfo, showStringByLength } from '@/utils'
import GetFromData from '@/views/commodity-management/grounding-commodity/components/form'
import { MenuItemType } from 'antd/es/menu/interface'
import { getMallTableData } from '@/api/commodity/batch'
import OverLine from '@/components/overLine'
const dict = await getDictInfo(
    'commodity_attribute,commodity_shelf_picture_source',
    false,
    void 0
)
type IProps = {
    tableData: any
    tableRef: any
    ids: number[]
}

interface Item {
    applicationDimension:number
	attribute: number
	brand: string
	categoryBig: string
	categoryId: number
	categoryPathName:string
	commodityCode: string
	commodityId: number
	commodityModel:string
	mainPicture: string
	pictureSource: number
	series: string
	title: string
}

const UpdateMiddlePlatform: React.FC<IProps> = ({ tableData, tableRef ,ids}) => {
    const formRef = useRef<FormInstance>(null)
    const [formValues, setFormValues] = useState<Item[]>(tableData)
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
    const [modal, setModal] = useState<{
        id: number | React.Key[]
        type: number
        open: boolean
        commodityId?: number
    }>({ open: false, type: 3, id: 0 })

    const formatTitle = (config: string[], record: any) => {
        const array = config.map(i => i == 'model'? 'commodityModel':i)
         return array.reduce((a, b) => a + record[b],[''])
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
                    <span style={{ color: '#F03C3C' }}>*</span>图片来源
                </div>
            ),
            dataIndex: 'pictureSource',
            render: (text: string, record: any) => dict['commodity_shelf_picture_source']?.find((i: any) => i.value == text)?.label
        },
        {
            title: (
                <div>
                    <span style={{ color: '#F03C3C' }}>*</span>缩略图
                </div>
            ),
            dataIndex: 'mainPicture',
            align: 'center',
            render: (value: string) => (
                            <Image
                                style={{ objectFit: 'contain' }}
                                width={55}
                                height={55}
                                preview={value ? true : false}
                                fallback={noPicturePng}
                                src={value ? value : noPicturePng}
                            />
                        )
        },    
        {
            width: 220,
            title: (
                <div>
                    <span style={{ color: '#F03C3C' }}>*</span>商品标题
                </div>
            ),
            dataIndex: 'title',
            render: (value: string, record: any) => {
                if (record.titleConfigType) {
                    return record.titleConfigType == 2 ? record.titleInputValue : formatTitle(record.titleConfigValue, record)
                } else {
                    return <OverLine overLine={1}>{value}</OverLine>
                }
            }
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
    const menuItems: MenuItemType[] = [
        {
            label: '基础信息',
            key: 4
        },
        {
            label: '商品组图',
            key: 5
        },
        {
            label: '基础信息&组图',
            key: 6
        }
    ]

    useEffect(() => {
        console.log(ids)
        getMallTableData(ids).then(({data}: {data:Item[]}) => {
            setFormValues(data.map(o => ({...o, maintainFlag: false})))
            }
        )
    }, [ids])
    const handleBatchItems = (obj: any) => {
        console.log(obj)
        const object = {
            ...obj,
            ...obj.mainPicture_edit ?{ mainPicture: obj.mainPicture_edit?.[0]?.src
				 || undefined
            } : {},
            ...obj.subPictureList_edit ? {
                subPictureList
                    : obj.subPictureList_edit?.map((i: { src: string }) => i.src)
            } : {},
        }
    
        setFormValues((prev) => {
            return prev.map((item) => {
                return selectedRowKeys.includes(item.commodityId) ? { ...item, ...object } : item
            })
        })
        onDrawerClose()
    }
    const onDrawerClose = () => {
        setModal({ open: false ,id: 0, type: 3 })
    }

    const handleSubmit = () => {
        formRef.current?.validateFields().then((values) => {
            handleBatchItems(values)
        })
    }
    useImperativeHandle(tableRef, () => ({
        getMallData: () => {
            return formValues
        }
    }))
    return (
        <div>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center',marginBottom: 16}}>
                <Dropdown
                    disabled={selectedRowKeys.length === 0}
                    menu={{
                        items: menuItems,
                        style: { textAlign: 'center' },
                        onClick: ({ key }) => {
                            setModal({ type: Number(key), open: true, id: selectedRowKeys })
                        }
                    }}
                    placement="bottomLeft"
                    arrow
                >
                    <Button disabled={selectedRowKeys.length === 0} type="primary">批量设置</Button>
                </Dropdown>
                <div>
                    已选择 {selectedRowKeys.length} 项
                </div>
            </div>
            <Table
                scroll={{ x: 1250 ,y:800}}
                columns={columns}
                rowKey="commodityId"
                virtual
                pagination={false}
                dataSource={formValues}
                rowSelection={{
                    columnWidth:50,
                    selectedRowKeys,
                    onChange: (selectedRowKeys: React.Key[]) => {
                        setSelectedRowKeys(selectedRowKeys)
                    }
                }}
            />
            {modal.open && <Drawer
                title={<span style={{ fontWeight: 'bold' }}>{`批量编辑 (${menuItems.find(i => i?.key == modal.type)?.label})`}</span>}
                open={modal.open}
                onClose={onDrawerClose}
                onOk={handleSubmit}
                width={750}
                footer={
                    <div className="footer-node">
                        {1 === modal.type ? (
                            <Button type="primary" loading={false} onClick={() => onDrawerClose()}>
                                关闭
                            </Button>
                        ) : <>
                            <Button type="primary" ghost onClick={() => onDrawerClose()}>
                                取消
                            </Button>
                            <Button type="primary" loading={false} onClick={() => handleSubmit()}>
                                {[4, 5, 6].includes(modal.type) ? '批量' : ''}保存
                            </Button>
                        </>}
                    </div>
                }
            >
                <GetFromData setOpenDrawer={onDrawerClose} setDrawerData={setModal} state={modal} formRef={formRef}></GetFromData>
            </Drawer>}
        </div>
    )
}

export default UpdateMiddlePlatform
