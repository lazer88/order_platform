import useLocation from '@/hooks/use-location'
import TitleBar from "@/components/title-bar";
import { Button, Col, Form, Input, Modal, PaginationProps, Row, NamePath, Space, Table, message } from '@shared/deps/antd';
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react';
import { ICommodityInfo, ICommodityTableItem, IOrderTableItem } from '../interface'
;
import { getExternalWarehouseCustomerList, getExternalWarehouseCommodityList, getSelectedExternalWarehouseCommodityList, getExternalWarehouseCommodityListForUpdate } from "@/api/send-out-goods/send-order/add";
import { FormInstance } from '@shared/deps/form-render'
import { Schema } from '@/components/form-render/interface'
import { dict } from '../config'
import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks';
import FormRender from "@/components/form-render";
import { ColumnsType } from '@shared/deps/antd'
import modules from '../../index.module.scss'
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";
import warningIcon from '@/assets/images/icons/warning.png'
import ConfirmModal, { ConfirmProps } from "@/components/confirm-modal";
import { checkBasicPrice, filterDuplicateObjects, getStock } from "../until";
import DuplicateCommodity from "./duplicate-commodity";
// import ConfirmModal, { ConfirmProps } from "@/components/confirm-modal";

type Props = {
    open: boolean
    onClose: Function
    commodityInfo: ICommodityInfo
    dataSource: TypeTableItem[]
    getGoods: (data: ICommodityTableItem[], goodsObj: { customerSource: number, channelOutletsId?: number, customerArchivesId?: number, productLine: number, customerName: string, warehouseList: { label: string, value: string }[] }) => void
    warehouseCode: string
}

type TypeTableItem = {
    commodityModel: string,
    orderCommodityTotalQty: number,
    requestedShipmentQty: number,
    shippedQty: number,
    signedQty: number,
    commodityQty: number,
    currentRequestCommodityQty: number,
    priceApplicationId?: number
    canPickUpCommodityQty: number
}

type IPageOption = {
    // size: number,
    // current: number
    // total: number,
    loading: boolean
}
interface IOrderCustomer {
    value: number | string   //  渠道id或者客户档案id
    label: string    //  客户名称
    customerSource: number, // 客户类型
    productLineList: {   //  产品线
        value: number | string
        label: string
    }[]
    externalWarehouseList: {
        value: string
        label: string
    }[]
}
export const getMessage = (val: string) => (
    <div style={{ marginLeft: '30px' }}>
        <img style={{ width: '12px', height: '12px', marginRight: '4px', marginTop: '-2px' }} src={warningIcon} />
        <span style={{ fontSize: '12px' }}>{val}</span>
    </div>
)

export default function index(props: Props) {
    const { open, onClose, commodityInfo, getGoods, dataSource, warehouseCode } = props
    const { state } = useLocation()
    const [form] = Form.useForm()

    const formRef = useRef<FormInstance>(null)
    const [modalData, setModalData] = useSetState<ConfirmProps>({ visible: false, title: '', description: '' })

    const [customerOptions, setCustomerOptions] = useState<IOrderCustomer[]>([]) // 客户数据
    const [duplicateModal, setDuplicateModal] = useState<{ open: boolean; failData: ICommodityTableItem[] }>({
            open: false,
            failData: []
    })
    const [customerChangeOptions, setCustomerChangeOptions] = useSetState<{ [key: string]: { value: number | string, label: string }[] }>({
        productLineOptions: [],// 产品线
        externalWarehouseList: [],// 仓库名称
    })
    const [modalInfo, setModalInfo] = useSetState({
        // data: {},
        showToProduct: false
    })

    const [pageOption, setPageOption] = useSetState<IPageOption>({
        // size: 10,
        // current: 1,
        // total: 0,
        loading: false
    })
    const lastSearchedWarehouseCode = useRef<string | number | undefined>(undefined)

    const onSearch = () => {
        formRef.current && formRef.current.validateFields().then((val) => {
            const customerSource = customerOptions?.find((i) => val.customerName == i.value)?.customerSource
            const param = {
                customerSource: customerSource,
                ...customerSource === 1
                    ? { channelOutletsId: val.customerName }
                    : { customerArchivesId: val.customerName },
                productLine: val.productLine,
                externalWarehouseCode: val.warehouseName ?? '',
                commodityModelLike: val.commodityModelLike ?? null,
                // page: 1,
                // size: 10
            }
            // setModalInfo({ data: param })
            getCommodityList(param)
            // backFillCommodity(val?.warehouseName)
        })
    }
    const onReset = () => {
        formRef.current?.setValues({
            warehouseName: undefined,
            commodityModelLike: undefined,
        })
        setRowList([])
        getCustomerList()
    }
    const searchBtnPage = () => {
        return (
            <div style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button type="primary" ghost onClick={onReset}>
                        重置
                    </Button>
                    <Button
                        type="primary"
                        htmlType="submit"
                        // loading={pageOption.loading}
                        style={{ marginLeft: 16 }}
                        onClick={onSearch}
                    >
                        查询
                    </Button>
                </div>
            </div>
        )
    }
    const schemaSearch: Schema = {
        type: 'object',
        column: 3,
        labelWidth: 110,
        displayType: 'row',
        properties: {
            productLineTitle: {
                type: 'string',
                widget: 'titleBar',
                width: '100%',
                props: {
                    label: '客户及产品线',
                }
            },
            customerName: {
                type: 'string',
                widget: 'select',
                title: '客户名称',
                placeholder: '请选择',
                rules: [{ required: true, message: '请选择客户' }],
                disabled: customerOptions.length == 1 || (state?.deliveryId > 0 && !commodityInfo.isOperate),
                props: {
                    options: customerOptions
                }
            },
            productLine: {
                type: 'string',
                widget: 'select',
                title: '产品线',
                placeholder: '请选择',
                rules: [{ required: true, message: '请选择产品线' }],
                disabled: (state?.deliveryId > 0 && !commodityInfo.isOperate) || customerChangeOptions.productLineOptions.length === 1 || `{{!formData.customerName}}`,
                props: {
                    allowClear: true,
                    options: customerChangeOptions.productLineOptions
                }
            },
            goodsTitle: {
                type: 'string',
                widget: 'titleBar',
                width: '100%',
                hidden: !modalInfo.showToProduct,
                props: {
                    label: '选择商品',
                }
            },
            warehouseName: {
                type: 'string',
                widget: 'select',
                title: '外仓仓库名称',
                placeholder: '请选择仓库',
                rules: [{ required: true, message: '请选择仓库' }],
                hidden: !modalInfo.showToProduct,
                disabled: customerChangeOptions.externalWarehouseList?.length === 1,
                props: {
                    allowClear: true,
                    options: customerChangeOptions.externalWarehouseList ?? []
                }
            },
            commodityModelLike: {
                type: 'string',
                title: '商品型号',
                placeholder: '请输入型号',
                max: 100,
                hidden: !modalInfo.showToProduct,
                props: {
                    allowClear: true
                }
            },
            search: {
                type: 'html',
                widget: 'searchBtnPage',
                hidden: !modalInfo.showToProduct,
            }
        }
    }
    const columns: ColumnsType<TypeTableItem> = [
        {
            width: 90,
            title: '序号',
            dataIndex: 'key',
            render: (text: string, record: TypeTableItem, index: number) => <>{index + 1}</>
        },
        {
            title: '商品型号',
            dataIndex: 'commodityModel'
        },
        {
            title: '下单数量',
            dataIndex: 'orderCommodityTotalQty',
            align: 'right',
            render: (text: number) => <>{text || text == 0 ? text : 0}</>
        },
        {
            title: '已申请数量',
            dataIndex: 'requestedShipmentQty',
            align: 'right',
            render: (text: number) => <>{text || text == 0 ? text : 0}</>
        },
        {
            title: '已发货数量',
            dataIndex: 'shippedQty',
            align: 'right',
            render: (text: number) => <>{text || text == 0 ? text : 0}</>
        },
        {
            title: '已签收数量',
            dataIndex: 'signedQty',
            align: 'right',
            render: (text: number) => <>{text || text == 0 ? text : 0}</>
        },
        {
            title: '可申请数量',
            dataIndex: 'canPickUpCommodityQty',
            align: 'right',
            // render: (text: number, record) => {
            //     // 下单数 - 已申请数 - 本次申请
            //     const num = Number(record.orderCommodityTotalQty) - Number(record.requestedShipmentQty) - Number(record.commodityQty)
            //     return num
            // }
            render: (text: number) => <>{text || text == 0 ? text : 0}</>

        },
        {
            title: <span><span className={modules['span']}></span>{'本次申请数量'}</span>,
            dataIndex: 'currentRequestCommodityQty',
            width: '200px',
            render: (text: string, record: TypeTableItem, index: number) => (
                <Form.Item
                    name={[record.commodityModel, 'currentRequestCommodityQty']}
                    // initialValue={text}
                    getValueFromEvent={(e: any) => {
                        return e.target.value.replace(/[^\d]/g, '')
                    }}
                    rules={[
                        {
                            required: true,
                            validator: async (rule, value) => {
                                if (value > Number(record.orderCommodityTotalQty) - Number(record.requestedShipmentQty) - Number(record.commodityQty)) {
                                    throw true
                                }
                            },
                            message: getMessage('不能超过可申请数量')
                        },
                        {
                            validator: async (rule, value) => {
                                if (value.toString() && Number(value) <= 0) {
                                    throw true
                                }
                            },
                            message: getMessage('最低数量不能小于1')
                        },
                        { required: true, message: getMessage('请填写本次申请数量') }
                    ]}
                >
                    <Input
                        addonAfter={<PlusOutlined onClick={() => {
                            changeModalCommodityQty(record.commodityModel, 1)
                        }} />}
                        addonBefore={<MinusOutlined onClick={() => {
                            changeModalCommodityQty(record.commodityModel, -1)
                        }} />}
                        // onBlur={() => {
                        //     changeModalCommodityQty(record.commodityModel, 0)
                        // }}
                        style={{ width: '125px' }}
                        disabled={commodityInfo.isOperate}
                    ></Input>
                </Form.Item>
            )
        },
    ]
    const changeModalCommodityQty = (commodityModel: string, num: number) => {
        const formRow = form.getFieldsValue([commodityModel])
        const nums: number = (Number(formRow[commodityModel].currentRequestCommodityQty) + num) > 0 ? Number(formRow[commodityModel].currentRequestCommodityQty) + num : 0
        formRow[commodityModel].currentRequestCommodityQty = nums
        form.setFieldsValue(formRow)
        const listT: TypeTableItem[] = []
        const listS: TypeTableItem[] = []
        rowList.map((i) => {
            if (commodityModel == i.commodityModel) {
                const aa = {
                    ...i,
                    currentRequestCommodityQty: nums
                }
                listT.push(aa)
                form.validateFields([[commodityModel, 'currentRequestCommodityQty']])
            } else {
                listT.push(i)
            }
        })
        if (selectedRows.length) {
            selectedRows.map((i) => {
                if (commodityModel == i.commodityModel) {
                    const aa = {
                        ...i,
                        currentRequestCommodityQty: nums
                    }
                    listS.push(aa)
                } else {
                    listS.push(i)
                }
            })
        }
        setSelectedRows(listS)
        setRowList(listT)
    }
    const Footer = () => (
        <div
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}
        >
            <span>已选择 {selectedRowKey.length} 项</span>

            <Space>
                <Button type="primary" ghost onClick={() => onClose()}>
                    取消
                </Button>
                <Button
                    type="primary"
                    loading={pageOption.loading}
                    onClick={() => {
                        if (selectedRowKey.length) {
                            const list: NamePath[] = selectedRowKey.map((i) => { return [i, 'currentRequestCommodityQty'] })
                            form.validateFields(list).then((res) => {
                                let commodityQueryList = []
                                for (let key in res) {
                                    commodityQueryList.push({
                                        commodityModel: key,
                                        commodityQty: res[key].currentRequestCommodityQty
                                    })
                                }
                                const customerName = customerOptions?.find((i) => formRef.current?.getValues().customerName == i.value)?.label || ''
                                const customerSource = customerOptions?.find((i) => formRef.current?.getValues().customerName == i.value)?.customerSource || 0
                                const params = {
                                    commodityQueryList: commodityQueryList,
                                    customerSource: customerSource,
                                    ...customerSource === 1
                                        ? { channelOutletsId: formRef.current?.getValues().customerName }
                                        : { customerArchivesId: formRef.current?.getValues().customerName },
                                    productLine: formRef.current?.getValues().productLine,
                                    externalWarehouseCode: formRef.current?.getValues().warehouseName,
                                    isCheck: true,
                                    orderDeliveryInfoId: state?.deliveryId
                                }
                                const warehouseList = customerOptions?.find((i) => formRef.current?.getValues().customerName == i.value)?.externalWarehouseList?.filter(i => i.value === formRef.current?.getValues().warehouseName) || []
                                setPageOption({ loading: true })
                                getSelectedExternalWarehouseCommodityList(params).then(async ({ data }) => {
                                    if(!(Array.isArray(data) && data.length > 0)) {
                                        setPageOption({ loading: false })
                                        return message.error('发货单商品的数量已变更，请重新选择')
                                    }
                                    let commodityData = await getStock(data)
                                    commodityData = await checkBasicPrice(commodityData)
                                    const duplicateList = filterDuplicateObjects(commodityData, 'commodityId')
                                    if (duplicateList.length) {
                                        setDuplicateModal({ open: true, failData: duplicateList })
                                        return
                                    }
                                    getGoods(commodityData, {
                                        ...customerSource === 1
                                            ? { channelOutletsId: formRef.current?.getValues().customerName }
                                            : { customerArchivesId: formRef.current?.getValues().customerName }, customerSource: customerSource, productLine: formRef.current?.getValues().productLine, customerName: customerName, warehouseList: warehouseList
                                    })
                                    onClose()
                                }).catch(err => {
                                    if (err.response?.data?.msg && err.response?.data?.popupType === 2) {
                                        setModalData({
                                            title: '操作失败',
                                            visible: true,
                                            description: `${err.response.data.msg}`,
                                            warningMsg: '不能提交到同个发货单，请检查！',
                                            footer: [
                                                <Button type="primary" onClick={() => setModalData({ visible: false })}>
                                                    确定
                                                </Button>
                                            ]
                                        })
                                    }
                                }).finally(() => {
                                    setPageOption({ loading: false })
                                })
                            })
                        } else {
                            message.error('请选择商品')
                        }
                    }}
                >
                    确定
                </Button>
            </Space>

        </div>
    )
    const [rowList, setRowList] = useState<TypeTableItem[]>([])
    const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
    const [selectedRows, setSelectedRows] = useState<TypeTableItem[]>([])

	const rowSelection = useMemo(() => {
		return {
			selectedRowKeys: selectedRowKey,
			preserveSelectedRowKeys: true,
			onChange: (selectedRowKeys: React.Key[], selectedRows: TypeTableItem[]) => {
				
				const selectedDataSource = dataSource?.filter(i => selectedRowKeys.includes(i.commodityModel)) ?? []
				const selectedRowList: TypeTableItem[] = []
				const modalMap: Record<string, boolean> = {}
				selectedRows.forEach(i => {
					if (i) {
						modalMap[i.commodityModel] = true
						selectedRowList.push({
							...i
						})
					}
				})
				selectedDataSource.forEach(i => {
					if (!modalMap[i.commodityModel]) {
						selectedRowList.push({
							...i,
                            currentRequestCommodityQty: i.commodityQty
						})
					}
				})
				setSelectedRowKey(selectedRowKeys)
				setSelectedRows(selectedRowList)
				// rowList.map((i) => {
				//     if (selectedRowKeys.includes(i.commodityModel) && Number(i.currentRequestCommodityQty) > Number(i.orderCommodityTotalQty) - Number(i.requestedShipmentQty) - Number(i.commodityQty)) {
				//         form.validateFields([[i.commodityModel, 'currentRequestCommodityQty']])
				//     } else {
				//         form.setFields([
				//             { name: [i.commodityModel, 'currentRequestCommodityQty'], errors: [] }
				//         ])
				//     }
				// })
			},
			getCheckboxProps: (record: TypeTableItem) => ({
				disabled: false
			})
		}
	}, [selectedRowKey, dataSource])

    const getCustomerList = async () => {
        await getExternalWarehouseCustomerList().then((res) => {
            const customerData = res.data.map((i: any) => {
                const productLineList = i.productLineList.map((j: number) => {
                    return {
                        value: j,
                        label: dict.map.commodity_product_line_value?.find(
                            (k: { label: string; value: string | number }) => k.value == j
                        )?.label
                    }
                })
                const externalWarehouseList = i.externalWarehouseList?.map((i: { externalWarehouseCode: string, externalWarehouseName: string }) => {
                    return { value: i.externalWarehouseCode, label: i.externalWarehouseName }
                })
                const idVal = i.channelOutletsId || i.customerArchivesId
                return {
                    value: idVal,
                    label: i.customerName,
                    customerSource: i.customerSource,
                    productLineList,
                    externalWarehouseList
                }
            })
            setCustomerOptions(customerData)
            if (customerData.length == 1) {
                formRef.current?.setValues({
                    customerName: customerData[0].value,
                    productLine: customerData[0].productLineList.length === 1 ? customerData[0].productLineList[0].value : undefined,
                    warehouseName: customerData[0].externalWarehouseList?.length === 1 ? customerData[0].externalWarehouseList[0].value : undefined
                })
                if (customerData[0].productLineList.length === 1) {
                    setModalInfo({ showToProduct: true })
                    if (customerData[0].externalWarehouseList?.length === 1) {
                        const param = {
                            customerSource: customerData[0].customerSource,
                            ...customerData[0].customerSource === 1
                                ? { channelOutletsId: customerData[0].value }
                                : { customerArchivesId: customerData[0].value },
                            productLine: customerData[0].productLineList[0].value,
                            externalWarehouseCode: customerData[0].externalWarehouseList[0]?.value ?? 0,
                            // page: 1,
                            // size: 10
                        }
                        getCommodityList(param)
                    }
                }
                setCustomerChangeOptions({
                    productLineOptions: customerData[0].productLineList,
                    externalWarehouseList: customerData[0].externalWarehouseList
                })
            } else {
                setCustomerChangeOptions({
                    productLineOptions: [],
                    externalWarehouseList: []
                })
            }
        })
    }
    const getCommodityList = (param?: any) => {
        setPageOption({ loading: true })
        const upData = async (data: TypeTableItem[]) => {
            const listF: { [key: string]: TypeTableItem } = {}
            const listT: TypeTableItem[] = []
            const listP: Record<string, number> = {}
            dataSource?.map((i) => {
                listP[i.commodityModel] = listP[i.commodityModel] ? listP[i.commodityModel] + Number(i.commodityQty) : Number(i.commodityQty)
            })
            data?.map((i) => {
                //  同一个仓库下同一个商品才进行数量回填
                const num = warehouseCode === param?.externalWarehouseCode && listP[i.commodityModel] ? listP[i.commodityModel] : i.canPickUpCommodityQty
                const listN =
                {
                    ...i,
                    currentRequestCommodityQty: num
                }
                listT.push(listN)
                listF[i.commodityModel] = listN
            })
            setRowList(listT)
            form.setFieldsValue(listF)
            const commodityModelArr = Object.keys(listF)
            //  当查询结果存在回填的商品且是同一个仓库下才进行回填处理
            // 是否在搜索时切换了外仓
            const isSwitchWarehouse = lastSearchedWarehouseCode.current !== undefined && lastSearchedWarehouseCode.current !== param?.externalWarehouseCode
            lastSearchedWarehouseCode.current = param?.externalWarehouseCode

            const isSameWarehouse = warehouseCode === param?.externalWarehouseCode
            const isBackFill = isSameWarehouse && dataSource.some(i => commodityModelArr.includes(i.commodityModel))
            backFillCommodity(isBackFill, isSwitchWarehouse)
            // setRowList(data)
            // setPageOption({
            //     current,
            //     size,
            //     loading: true
            // })
        }
        if (state?.deliveryId) {
            getExternalWarehouseCommodityListForUpdate({ id: state?.deliveryId, ...param }).then(({ data }) => {
                upData(data)
            }).finally(() => setPageOption({ loading: false }))
        } else {
            getExternalWarehouseCommodityList(param).then(({ data }) => {
                upData(data)
            }).finally(() => setPageOption({ loading: false }))

        }
    }
    // const onPaginationChange: PaginationProps['onChange'] = async (current, size) => {
    //     getCommodityList({ ...modalInfo.data, page: current, size })
    // }
    useEffect(() => {
        // 客户名称
        getCustomerList()
    }, [])
    useEffect(() => {
        if (commodityInfo.customerArchivesId) {
            formRef.current?.setValues({ customerName: commodityInfo.customerArchivesId })
        }
        if (commodityInfo.productLine) {
            setModalInfo({ showToProduct: true })
            formRef.current?.setValues({ productLine: commodityInfo.productLine })
        }
    }, [commodityInfo])

    //  查询列表数据时回填已选商品操作
    const backFillCommodity= useMemoizedFn((isBackFill: boolean, isSwitchWarehouse?: boolean) => {
        if(isBackFill) {
            setSelectedRowKey(dataSource.map(i => i.commodityModel))
			setSelectedRows(
				dataSource.map(i => {
					return {
						...i,
                        currentRequestCommodityQty: i.commodityQty
					}
				})
			)
        } else if (isSwitchWarehouse) {
            //  切换外仓仓库选项时，非已选仓库，重置勾选项
            setSelectedRowKey([])
			setSelectedRows([])
        }
    })

    return <>
        <Modal
            open={open}
            onCancel={() => onClose()}
            title={'选择外仓单商品'}
            width={1370}
            footer={<Footer />}
            maskClosable={false}>
            <FormRender
                ref={formRef}
                schema={schemaSearch}
                widgets={{ searchBtnPage }}
                watch={{
                    'customerName': (value) => {
                        formRef.current?.setValues({ productLine: undefined, warehouseName: undefined })
                        // formRef.current?.setErrorFields([{ name: 'productLine', error: ['请选择产品线'] }])
                        const productLineOptions = customerOptions?.find(
                            i => i.value == value
                        )?.productLineList ?? []
                        const externalWarehouseList = customerOptions?.find(
                            i => i.value == value
                        )?.externalWarehouseList ?? []
                        setCustomerChangeOptions({
                            productLineOptions: productLineOptions,
                            externalWarehouseList: externalWarehouseList
                        })
                        setRowList([])
                    },
                    'productLine': (value) => {
                        value && setModalInfo({ showToProduct: true })
                    }
                }}
            >

            </FormRender>
            <div style={{ minHeight: '400px' }}>
                {
                    modalInfo.showToProduct ?
                        <Form form={form}>
                            <Table
                                className={modules['table-global']}
                                columns={columns}
                                rowKey='commodityModel'
                                loading={pageOption.loading}
                                dataSource={rowList}
                                rowSelection={rowSelection}
                                pagination={false}
                            // pagination={
                            //     {
                            //         showQuickJumper: true,
                            //         showSizeChanger: true,
                            //         pageSize: pageOption.size,
                            //         current: pageOption.current,
                            //         total: pageOption.total,
                            //         showTotal: () => `共 ${pageOption.total} 条记录`,
                            //         pageSizeOptions: [10, 20, 30, 50, 100],
                            //         onChange: onPaginationChange
                            //     }
                            // }
                            />
                        </Form> : null
                }
            </div>
            {/* <Button
                onClick={() => {
                    setModalData({
                        title: '操作失败',
                        visible: true,
                        description: '选择外仓商品',
                        content: err?.response?.data?.msg,
                        warningMsg: '不能提交到同个发货单，请检查！',
                        footer: [
                            <Button type="primary" onClick={() => setModalData({ visible: false })}>
                                确定
                            </Button>
                        ]
                    })
                }}
            >弹窗</Button> */}
        </Modal>

        <ConfirmModal {...modalData} onCancel={() => setModalData({ visible: false })} />
        <DuplicateCommodity
            open={duplicateModal.open}
            failData={duplicateModal.failData}
            onClose={() => setDuplicateModal({ open: false, failData: [] })}
        />
    </>
}