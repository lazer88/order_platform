import React, { useEffect, useState, useRef } from '@shared/deps/react'
import { Button, Form, Input, Table, Col, Row, Modal, Cascader, message } from '@shared/deps/antd'
import { useLocalStorageState, useResetState, useSetState } from '@shared/deps/ahooks'
import { pageAuthorizationCommodity, getAuthorizationCategoryTree, listFailCommodity, commodityShelf } from '@/api/commodity-management'
import lodash from '@shared/deps/lodash'
import close from '@/assets/images/icons/close.png'
import HeaderForm from '@/components/header-form'
import _ from '@shared/deps/lodash'

interface props {
    setRowSelect: Function
    rowSelect: Item[]
    setVisible: Function
    visible: boolean
}

interface Item {
    id: number
    category: string
    brand: string
    model: string
    code: string
    unit: string
}

interface state {
    size: number
    page: number
    categoryIdList?: string[]
}

export default function Index(props: props) {
    const { setRowSelect, rowSelect, setVisible, visible } = props
    const commodity = [
        {
            title: '类目',
            width: 300,
            dataIndex: 'category',
        },
        {
            title: '品牌',
            width: 100,
            dataIndex: 'brand',
        },
        {
            title: '型号',
            width: 220,
            dataIndex: 'model',
        },
        {
            title: '商品编码',
            width: 170,
            dataIndex: 'code',
        },
        {
            title: '单位',
            width: 70,
            dataIndex: 'unit',
        }
    ]
    const [state, setState, resetState] = useResetState<state>({ size: 10, page: 1 })
    const [commodityData, setUniversal] = useState<{ list: {}[], total: number }>({ list: [], total: 0})
    const [loading, setloading] = useState(false)
    // 选择表单数据
    const [rowKey, setRowKey] = useState<React.Key[]>([]);
    const [idList, setIdList] = useState<React.Key[]>([]);
    const [rowslist, setRowslist] = useState<Item[]>([])
    
    const getPageCommoditiesForUniversal = () => {
        const param = _.cloneDeep(state) 
        if (param.categoryIdList && param.categoryIdList.length > 0) {
            // 检查是否需要转换（只在级联选择器值格式时转换）
            if (Array.isArray(param.categoryIdList[0])) {
                param.categoryIdList = param.categoryIdList.map((path: any) => {
                    const lastNode = path[path.length - 1];
                    const [, id] = lastNode.split('~+');
                    return id;
                });
            }
        }
        pageAuthorizationCommodity(param).then(async (res: any) => {
            setloading(true)
            const Commodities: any = []
            const getIdList: number[] = []
            if (res.data.records) {
                res.data.records.map((item: any, index: number) => {
                    const list: any = {}
                    list.category = item.category
                    list.brand = item.brand
                    list.model = item.model
                    list.code = item.code
                    list.unit = item.unit
                    list.id = item.id
                    Commodities.push(list)
                    getIdList.push(item.id)
                })
                setUniversal({ list: Commodities, total: res.data.total })
                setloading(false)
            }
            let lists: number[] = []
            await commodityShelf(getIdList).then((ress) => {
                lists = ress.data
            })
            let list: number[] = rowSelect.map((i) => i.id)
            setIdList(lists.concat(list))
        })
    }
    
    useEffect(() => {
        getPageCommoditiesForUniversal()
    }, [state])
    
    const getCateData = async () => {
        const res = await getAuthorizationCategoryTree()
        let tempData = res.data
        const convertData = (data: Array<any>) => {
            data.forEach(item => {
                if (item.children) {
                    convertData(item.children)
                }
                item.key = `${item.name}~+${item.id}`
            })
        }
        convertData(tempData)
        setCateOptions(tempData)
    }
    const [cateOptions, setCateOptions] = useState([])
    const [listFail, setlistFail] = useState([])
    const [errModal, setErrModal] = useState(false)
    // 添加商品
    const addCommodity = () => {
        if (rowKey.length === 0) {
            message.error('请选择商品')
        } else {
            const newRowslist = lodash.cloneDeep(rowslist)
            const newRowslistId = newRowslist.map((i: Item) => i.id)
            listFailCommodity(newRowslistId).then((res: any) => {
                if (res.data.length === 0) {
                    const DataCopy = lodash.cloneDeep(rowSelect)
                    const newList: Item[] = []
                    if (newRowslist.length > 0) {
                        newRowslist.map((item: Item) => {
                            let isRepeat = false
                            DataCopy.map((items: Item) => {
                                if (item.id == items.id) {
                                    isRepeat = true
                                }
                            })
                            isRepeat ? null : newList.push(item)
                        })
                    }
                    if (newList.length == 0 && newRowslist.length !== 0) {
                        message.warning('该商品已存在')
                    } else if (newList.length >= 0) {
                        message.success('已成功添加商品')
                        setRowSelect(DataCopy.concat(newList))
                        setVisible(false)
                    }
                } else if (res.data.length > 0) {
                    setErrModal(true)
                    setlistFail(res.data)
                }
            })
        }
    }
    const pageSizeChange = (current: number, size: number) => {
        setState(prev => ({
			...prev,
			page: current,
			size: size
		}))
    }
    const headerSchema = (cateOptions: any) => ({
        categoryIdList: {
            title: '类目',
            type: 'array',
            widget: 'cascader',
            props: {
                placeholder: '请选择类目',
                options: cateOptions,
                multiple: true,
                showSearch: true,
                maxTagCount: 'responsive',
                showCheckedStrategy: 'SHOW_CHILD',
                displayRender: (label: string[]) => label.join('/'),
                fieldNames: {
                    label: 'name',
                    value: 'key'
                },
                allowClear: true
            }
        },
        brand: {
            title: '品牌',
            type: 'string',
            widget: 'input',
            props: {
                placeholder: '请输入品牌',
                maxLength: 20
            }
        },
        model: {
            title: '型号',
            type: 'string',
            widget: 'input',
            props: {
                placeholder: '请输入型号',
                maxLength: 100
            }
        },
        code: {
            title: '商品编码',
            type: 'string',
            widget: 'input',
            props: {
                placeholder: '请输入编码',
                maxLength: 100
            }
        },
    })
    const reset = () => {
        resetState()
        setRowKey([])
	}

    useEffect(() => {
        if (visible) {
            setRowKey([])
            getCateData()
            getPageCommoditiesForUniversal()
        }
    }, [visible])
    return (
		<>
			<Modal
				title="选择商品"
				centered
				width={1000}
				footer={
					<>
						<div style={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
							<div>
								已选择<a>{rowslist.length}</a>项
							</div>
							<div>
								<Button style={{marginRight: 12}} onClick={() => setVisible(false)} type="primary" ghost>
									取消
								</Button>
								<Button
									type="primary"
									onClick={e => {
										addCommodity()
									}}
								>
									确定
								</Button>
							</div>
						</div>
					</>
				}
				open={visible}
				onCancel={() => {
					setVisible(false)
				}}
			>
            {  cateOptions.length &&<HeaderForm
                    schema={headerSchema(cateOptions)}
                    submit={(e: state) => {
                        setState(prev => ({
                            ...prev,
                            ...e,
                            page: 1,
                            size: 10
                        }))
                    }}
                    reset={reset} />}  
				<Table
					scroll={{ y: 420 }}
					columns={commodity}
					dataSource={commodityData.list}
					rowSelection={{
						selectedRowKeys: rowKey,
						preserveSelectedRowKeys: true,
						getCheckboxProps: (record: any) => ({
							disabled: idList.includes(record.id)
						}),
                        onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
                            setRowKey(selectedRowKeys);
                            setRowslist(selectedRows)
                        }
					}}
					rowKey={(record: any) => record.id}
					loading={loading}
					pagination={{
						total: commodityData.total,
						showSizeChanger: true,
						showQuickJumper: true,
						current: state.page,
						pageSize: state.size,
						showTotal: total => `共 ${total} 条`,
						onShowSizeChange: (current: number, pageSize: number) => pageSizeChange(current, pageSize),
						onChange: (page: any, pageSize: any) => {
							setState((state: state) => ({
                                ...state,
                                page
                            }))
						}
					}}
				></Table>
			</Modal>
			<Modal
				title="添加商品失败"
				open={errModal}
				centered
				width={950}
				footer={
					<Button
						type="primary"
						onClick={() => {
							setErrModal(false)
						}}
					>
						确定
					</Button>
				}
				onCancel={() => setErrModal(false)}
			>
				<div>
					<div
						style={{
							width: '100%',
							height: '36px',
							lineHeight: '29px',
							borderRadius: ' 5px',
							backgroundColor: '#fceded',
							border: '1px solid rgba(222, 26, 26, 0.64)',
							marginBottom: '10px'
						}}
					>
						<img
							style={{ width: '16px', height: '16px', marginLeft: '16px', marginRight: '8px' }}
							src={close}
						/>
						<span style={{ fontWeight: '600', verticalAlign: 'middle' }}>以下商品已不存在，添加失败</span>
					</div>
					<Table
						columns={commodity}
						dataSource={listFail}
						pagination={false}
						scroll={{ y: 300 }}
						rowKey={(record: any) => record.id}
					></Table>
				</div>
			</Modal>
		</>
	)
}
