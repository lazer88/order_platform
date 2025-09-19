import { getDictInfo, showFileStringByLength, showStringByLength, toPrice } from "@/utils"
import { ObjectMapStructure } from "@/utils/dict.handler"
import type { ColumnsType } from '@shared/deps/antd'
import { EyeOutlined, EyeInvisibleOutlined, InfoCircleOutlined } from '@ant-design/icons'
import { SetState } from '@shared/deps/ahooks'
import { Button, Col, Divider, Form, Input, Popover, Row, Spin, Tooltip, Typography } from '@shared/deps/antd'
import { Schema } from '@/components/form-render'
import { erpSingleStock, getOrderInfoConsigneeDesensitizationInfo, getscheduling, omsSingleStock, singleStockAndSchedule } from "@/api/order-mangement/delivery"
import OverLine from "@/components/overLine"
import { isNumber } from '@shared/deps/lodash'
import dayjs from '@shared/deps/dayjs'

export interface DataType {
    batchNum: number
    id: number
    provinceName: string
    cityName: string
    areaName: string
    detailedAddress: string
    isDisplayRiskIcon: boolean
    projectCode: string
    deliveryBatchNum: number
    productionScheduleDate: number
}

export interface IStockData {
    commodityCode: string
    assignedQuantity: string
    financeQuantity: string
    occupancyQuantity: string
    sellableQuantity: string
}

interface ModalDataType {
    batch: string
    commodityCode: string
    commodityModel: string
    dailyProduction: number
    nextDayProduction: number
    sevenDayProduction: number
    threeDayProduction: number
}

export type InfoType = {
    phoneShow: {
        isShow: boolean;
        value: {
            consigneePhoneNumber: string;
        };
    };
    addressShow: {
        isShow: boolean;
        value: {
            // provinceName: string;
            // cityName: string;
            // areaName: string;
            detailedAddress: string;
        };
    };
    idShow: {
        isShow: boolean;
        value: {
            idCardNumber: string;
        }
    };
    plateShow: {
        isShow: boolean;
        value: {
            licensePlateNumber: string;
        }
    }
}

export const dict = await getDictInfo(
    `order_delivery_status,order_delivery_type,order_warehouse_info,order_type,order_product_line,order_delivery_method,order_delivery_type,finance_invoice_type,order_trade_bill_trade_status,
    oppty_participation_mode,oppty_project_type,finance_price_application_scene_type,commodity_price_type,commodity_attribute`,
    false,
    ObjectMapStructure
)

export const detailsInfo = [
    {
        name: '发票类型',
        value: 'invoiceType',
        render: (val: any) => {
            return dict.finance_invoice_type[val?.['invoiceType']]
        }
    },
    { name: '发票抬头', value: 'invoiceTitle' },
    {
        name: '纳税人识别号',
        value: 'taxpayerCode',
        render: (val: any) => {
            return showFileStringByLength(val?.['taxpayerCode'], 12)
        }
    },
    { name: '收票人', value: 'ticketCollector' },
    { name: '联系电话', value: 'contactPhone' },
    { name: '收票邮箱', value: 'invoiceEmail' },
    {
        name: '收票地址',
        value: 'Address',
        render: (val: any) => {
            return `${val?.['provinceName'] ?? ''}${val?.['cityName'] ?? ''}${val?.['areaName'] ?? ''}${val?.['detailAddress'] ?? ''
                }`
        }
    }
]

export const dasicInfo = [
    { name: '业务伙伴代码', value: 'businessPartnerCode', purview: 'businessPartnerCode' },
    { name: '合同编号', value: 'contractNo', purview: 'contractNo' },
    { name: '合同名称', value: 'contractName', purview: 'contractName' },
    { name: '二级账户代码', value: 'secondaryAccountCode', purview: 'secondaryAccountCode' },
    { name: '合同甲方', value: 'partyAName', purview: 'partyAName' },
    { name: '合同乙方', value: 'partyBName', purview: 'partyBName' },
    { name: '合同丙方', value: 'partyCName', purview: 'partyCName' },
    { name: '合同丁方', value: 'partyDName', purview: 'partyDName' },
    { name: '合同戊方', value: 'partyEName', purview: 'partyEName' },
]

export const getColumns = (
    deliveryType: string | number,
    endInfo: InfoType,
    setEndInfo: SetState<InfoType>
) => {
    const getInfo = async (id: number | string, queryType: number) => {
        try {
            const res: any = await getOrderInfoConsigneeDesensitizationInfo({ id, queryType })
            switch (queryType) {
                // 手机号码
                case 1: {
                    setEndInfo({
                        phoneShow: {
                            isShow: true,
                            value: {
                                consigneePhoneNumber: res?.data?.consigneePhoneNumber
                            }
                        }
                    })
                    break
                }
                // 身份证号
                case 2: {
                    setEndInfo({
                        idShow: {
                            isShow: true,
                            value: {
                                idCardNumber: res?.data?.idCardNumber,
                            }
                        }
                    })
                    break
                }
                // 车牌号
                case 3: {
                    setEndInfo({
                        plateShow: {
                            isShow: true,
                            value: {
                                licensePlateNumber: res?.data?.licensePlateNumber
                            }
                        }
                    })
                    break
                }
                // 详细信息
                case 4: {
                    setEndInfo({
                        addressShow: {
                            isShow: true,
                            value: {
                                // provinceName: res?.data?.provinceName,
                                // cityName: res?.data?.cityName,
                                // areaName: res?.data?.areaName,
                                detailedAddress: res?.data?.detailedAddress
                            }
                        }
                    })
                    break
                }
            }
        } catch (e) {
            console.log(e)
        }
    }
    //  配送类型是外仓（4）的列表
    const columnsOne = [
        {
            title: '仓库名称',
            dataIndex: 'externalWarehouseName',
            width: 240,
        },
        {
            title: '姓名',
            dataIndex: 'consigneeName',
            width: 240,
        },
        {
            title: '收货人电话',
            dataIndex: 'consigneePhoneNumber',
            width: 240,
            render: (value: any, record: DataType) => {
                return (
                    <div>
                        {endInfo?.phoneShow?.isShow ? (
                            <>
                                <span style={{ marginRight: '10px' }}>{endInfo?.phoneShow?.value?.consigneePhoneNumber}</span>
                                <EyeInvisibleOutlined style={{ color: '#503FA6' }} onClick={() => setEndInfo({ phoneShow: { isShow: false, value: endInfo?.phoneShow?.value } })} />
                            </>
                        ) : (
                            <>
                                <span style={{ marginRight: '10px' }}>{value}</span>
                                <EyeOutlined style={{ color: '#503FA6' }} onClick={() => getInfo(record?.id, 1)} />
                            </>
                        )}
                    </div>
                )
            }
        },
        {
            title: '详细地址',
            dataIndex: 'address',
            // render: (val: string, record: DataType) =>
            //     `${record.provinceName ?? ''}${record.cityName ?? ''}${record.areaName ?? ''}****`
            render: (val: string, record: DataType) => {
                return (
                    <div>
                        {
                            endInfo?.addressShow?.isShow ? (
                                <>
                                    <span style={{ marginRight: '10px' }}>{
                                        `${record.provinceName ?? ''}${record.cityName ?? ''}${record.areaName ?? ''}${endInfo?.addressShow?.value?.detailedAddress ?? ''}`
                                    }</span>
                                    <EyeInvisibleOutlined style={{ color: '#503FA6' }} onClick={() => setEndInfo({ addressShow: { isShow: false, value: endInfo?.addressShow?.value } })} />
                                </>
                            ) : (
                                <>
                                    <span style={{ marginRight: '10px' }}>{`${record.provinceName ?? ''}${record.cityName ?? ''}${record.areaName ?? ''}****`}</span>
                                    <EyeOutlined style={{ color: '#503FA6' }} onClick={() => getInfo(record?.id, 4)} />
                                </>
                            )
                        }
                    </div>
                )
            }
        }
    ]

    //  配送类型是小库，工地（1，2）的列表
    const columnsTwo = [
        {
            title: '姓名',
            dataIndex: 'consigneeName',
            width: 240,
        },
        {
            title: '手机号码',
            dataIndex: 'consigneePhoneNumber',
            width: 240,
            render: (value: any, record: DataType) => {
                return (
                    <div>
                        {endInfo?.phoneShow?.isShow ? (
                            <>
                                <span style={{ marginRight: '10px' }}>{endInfo?.phoneShow?.value?.consigneePhoneNumber}</span>
                                <EyeInvisibleOutlined style={{ color: '#503FA6' }} onClick={() => setEndInfo({ phoneShow: { isShow: false, value: endInfo?.phoneShow?.value } })} />
                            </>
                        ) : (
                            <>
                                <span style={{ marginRight: '10px' }}>{value}</span>
                                <EyeOutlined style={{ color: '#503FA6' }} onClick={() => getInfo(record?.id, 1)} />
                            </>
                        )}
                    </div>
                )
            }
        },
        {
            title: '详细地址',
            dataIndex: 'address',
            render: (val: string, record: DataType) => {
                return (
                    <div>
                        {
                            endInfo?.addressShow?.isShow ? (
                                <>
                                    <span style={{ marginRight: '10px' }}>{
                                        `${record.provinceName ?? ''}${record.cityName ?? ''}${record.areaName ?? ''}${endInfo?.addressShow?.value?.detailedAddress ?? ''}`
                                    }</span>
                                    <EyeInvisibleOutlined style={{ color: '#503FA6' }} onClick={() => setEndInfo({ addressShow: { isShow: false, value: endInfo?.addressShow?.value } })} />
                                </>
                            ) : (
                                <>
                                    <span style={{ marginRight: '10px' }}>{`${record.provinceName ?? ''}${record.cityName ?? ''}${record.areaName ?? ''}****`}</span>
                                    <EyeOutlined style={{ color: '#503FA6' }} onClick={() => getInfo(record?.id, 4)} />
                                </>
                            )
                        }
                        {
                            deliveryType === '2' && record?.isDisplayRiskIcon === true ?
                                <Popover content={'当前收货地址与销司小库接近，请注意识别'} trigger="click">
                                    <InfoCircleOutlined style={{ color: 'red', marginLeft: '10px' }} />
                                </Popover> : <></>
                        }
                    </div>
                )
            }

        }
    ]

    //  配送类型是外仓提货，自提（3，6）的列表
    const columnsThree = [
        {
            title: '姓名',
            dataIndex: 'consigneeName',
            width: 240
        },
        {
            title: '手机号码',
            dataIndex: 'consigneePhoneNumber',
            width: 240,
            render: (value: any, record: DataType) => {
                return (
                    <>
                        {/* {
                            deliveryType === '3' ? 
                            <div> */}
                        {endInfo?.phoneShow?.isShow ? (
                            <>
                                <span style={{ marginRight: '10px' }}>{endInfo?.phoneShow?.value?.consigneePhoneNumber}</span>
                                <EyeInvisibleOutlined style={{ color: '#503FA6' }} onClick={() => setEndInfo({ phoneShow: { isShow: false, value: endInfo?.phoneShow?.value } })} />
                            </>
                        ) : (
                            <>
                                <span style={{ marginRight: '10px' }}>{value}</span>
                                <EyeOutlined style={{ color: '#503FA6' }} onClick={() => getInfo(record?.id, 1)} />
                            </>
                        )}
                        {/* </div> : <><span style={{ marginRight: '10px' }}>{value}</span></>
                        }
                         */}
                    </>
                )
            }
        },
        {
            title: '身份证号码',
            dataIndex: 'idCardNumber',
            width: 240,
            render: (value: any, record: DataType) => {
                return (
                    <>
                        {/* {
                            deliveryType === '3' ? 
                            <div> */}
                        {endInfo?.idShow?.isShow ? (
                            <>
                                <span style={{ marginRight: '10px' }}>{endInfo?.idShow?.value?.idCardNumber}</span>
                                <EyeInvisibleOutlined style={{ color: '#503FA6' }} onClick={() => setEndInfo({ idShow: { isShow: false, value: endInfo?.idShow?.value } })} />
                            </>
                        ) : (
                            <>
                                <span style={{ marginRight: '10px' }}>{value}</span>
                                <EyeOutlined style={{ color: '#503FA6' }} onClick={() => getInfo(record?.id, 2)} />
                            </>
                        )}
                        {/* </div> : <><span style={{ marginRight: '10px' }}>{value}</span></>
                        }
                         */}
                    </>
                )
            }
        },
        {
            title: '车牌号',
            dataIndex: 'licensePlateNumber',
            render: (value: any, record: DataType) => {
                return (
                    <>
                        {/* {
                            deliveryType === '3' ? 
                            <div> */}
                        {endInfo?.plateShow?.isShow ? (
                            <>
                                <span style={{ marginRight: '10px' }}>{endInfo?.plateShow?.value?.licensePlateNumber}</span>
                                <EyeInvisibleOutlined style={{ color: '#503FA6' }} onClick={() => setEndInfo({ plateShow: { isShow: false, value: endInfo?.plateShow?.value } })} />
                            </>
                        ) : (
                            <>
                                <span style={{ marginRight: '10px' }}>{value}</span>
                                <EyeOutlined style={{ color: '#503FA6' }} onClick={() => getInfo(record?.id, 3)} />
                            </>
                        )}
                        {/* </div> : <><span style={{ marginRight: '10px' }}>{value}</span></>
                        } */}

                    </>
                )
            }
        }
    ]
    //  配送类型是工地
    const columnsTwo_ = [
        {
            title: '收货人身份证号码',
            dataIndex: 'idCardNumber',
            width: 240,
            render: (value: any, record: DataType) => {
                return (
                    <>
                        {endInfo?.idShow?.isShow ? (
                            <>
                                <span style={{ marginRight: '10px' }}>{endInfo?.idShow?.value?.idCardNumber}</span>
                                <EyeInvisibleOutlined style={{ color: '#503FA6' }} onClick={() => setEndInfo({ idShow: { isShow: false, value: endInfo?.idShow?.value } })} />
                            </>
                        ) : (
                            <>
                                <span style={{ marginRight: '10px' }}>{value}</span>
                                <EyeOutlined style={{ color: '#503FA6' }} onClick={() => getInfo(record?.id, 2)} />
                            </>
                        )}
                    </>
                )
            }
        },
    ]
    const deliveryColumnsObj: Record<string, ColumnsType<DataType>> = {
        '1': columnsTwo,
        '2': columnsTwo.concat(columnsTwo_),
        '3': columnsThree,
        '4': columnsOne,
        '6': columnsThree
    }
    return deliveryColumnsObj?.[deliveryType]
}

const DescriItem: React.FC<{ label: string; span?: number }> = props => {
    return (
        <Col className="descri-item" span={props.span || 12}>
            <span className="descri-item-label">{props.label}</span>
            <span className="descri-item-content">
                <OverLine overLine={1}>{props.children as string}</OverLine>
            </span>
        </Col>
    )
}

export const getDTOColumns = (
    setOpen: React.Dispatch<React.SetStateAction<boolean>>,
    setStockDetail: React.Dispatch<React.SetStateAction<{ isErp: boolean, open: boolean, data: IStockData[], warehouseName: string }>>,
    setAddId: any,
    isEdit: boolean,
    deliveryType: string | number,
    externalWarehouseName: string,
    externalWarehouseCode: number | string,
    supplierOutletsId: any,
    setOutputData: React.Dispatch<any>,
    loading: boolean,
    isShowError: boolean,
    isEditBatchNum: boolean,
    approvalConfig?: any,
) => {
    let wareHoses: any = []
    // for (let i in dict.order_warehouse_info) {
    //     let one = {
    //         title: `${dict.order_warehouse_info[i]}库存`,
    //         dataIndex: i,
    //         render: (text: string, record: any) => {
    //             const name = record?.wareHouses?.filter((item: any) => item.warehouseCode === i)[0]?.stockQuantity
    //             return < Button type="link" onClick={() => {
    //                 getStockNum(`${dict.order_warehouse_info[i]}`, record?.batchNum, record.commodityCode, record?.commodityModel, supplierOutletsId, i)
    //             }}>
    //                 {name}
    //             </Button >
    //         },
    //         width: 160,
    //     }
    //     wareHoses.push(one)
    // }
    let stockColumns: Record<string, string> = {}
    for (let i in dict?.order_warehouse_info) {
        stockColumns[i] = dict?.order_warehouse_info[i]
        stockColumns[`${i}-erp`] = dict?.order_warehouse_info[i] + 'erp'
    }
    for (let i in stockColumns) {
        let one = {
            title: `${stockColumns[i]}`,
            dataIndex: i,
            render: (text: string, record: any) => {
                const isErp = i.indexOf('-') > -1
                const stockName = i.split('-')?.[0]
                const stockData = record?.wareHouses?.filter((item: any) => item.warehouseCode === stockName)[0]
                const name = isErp ? stockData?.erpSellableStockQuantity : stockData?.omsSellableStockQuantity
                return (
                    <Spin spinning={loading}>
                        {
                            name !== void 0 ? < Button type="link" loading={loading} onClick={() => {
                                // getStockNum(`${dict.order_warehouse_info[i]}`, record?.batchNum, record.commodityCode, record?.commodityModel, supplierOutletsId, i, record?.commodityAttribute, record?.schedulBatchNum)
                                getStockDetail(isErp, record?.productionScheduleBatchNum, supplierOutletsId, record?.commodityCode, stockName, `${stockColumns[i]}`, record?.commodityAttribute)
                            }}>
                                {name}
                            </Button > : '暂无库存'
                        }

                    </Spin>

                )

            },
            width: 210,
        }
        wareHoses.push(one)
    }
    const getStockNum = (type: string, batch: string, commodityCode: string, commodityModel: string, channelOutletsId: number, i: string, commodityAttribute: number, schedulBatchNum: string) => {
        // 如果商品是非标商品，传批次号，如果是标准商品，则不传批次号
        // commodityAttribute 1为标品 2为非标
        // 入参不传商品型号 去掉commodityModel
        if (type) {
            singleStockAndSchedule({ batch: commodityAttribute === 1 ? undefined : schedulBatchNum, commodityCode, channelOutletsId, financeWarehouseCodes: [i] }).then((res) => {
                setOutputData(res.data.map((i: any, index: number) => { return { ...i, key: index } }))
            })
        } else {
            getscheduling({ batch: commodityAttribute === 1 ? undefined : schedulBatchNum, commodityCode, channelOutletsId }).then((res) => {
                setOutputData(res.data.map((i: any, index: number) => { return { ...i, key: index } }))
            })
        }
        // setOutputData(params)
        // setOutputOpen({ name: type, open: true })
    }
    const getStockDetail = async (isErp: boolean, batch: string, channelOutletsId: number, commodityCode: string, warehouseCode: string, warehouseName: string, commodityAttribute: number) => {
        const params = {
            batch: commodityAttribute === 1 ? undefined : batch,
            channelOutletsId,
            commodityCode,
            warehouseCode
        }
        const result = isErp ? await erpSingleStock(params) : await omsSingleStock(params)
        setStockDetail({ data: result?.data, open: true, isErp: isErp, warehouseName: warehouseName })
    }
    const hasCustomizeColumn = [1, 2, 3].includes((Number(approvalConfig.approvalItemDTOList?.[0]?.orderType) as number) ?? '')
    const columnsDTOList: ColumnsType<DataType> = [
        {
            title: '序号',
            width: 60,
            align: 'center',
            dataIndex: 'id',
            fixed: 'left',
            render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
        },
        {
            title: '操作',
            dataIndex: 'operation',
            width: 150,
            fixed: 'left',
            render: (text: string, record: any, index: number) => (
                <>
                    {
                        isEdit ? <Typography.Link style={{ marginLeft: 8 }} onClick={() => { setAddId(record.id), setOpen(true) }}>指定发货基地</Typography.Link>
                            : <></>
                    }
                </>
            )
        },
        {
            title: '订单号',
            dataIndex: 'orderInfoCode',
            width: 170,
        },
        {
            title: '设备运达地点',
            dataIndex: 'equipmentDeliveryAddressDTO',
            width: 120,
            ellipsis: {
                showTitle: false
            },
            render: (text: {
                provinceName: string
                cityName: string
                areaName: string
                townName: string
                detailedAddress: string
            }) => {
                const { provinceName, cityName, areaName, townName, detailedAddress } = text ?? {}
                const content = text ? `${provinceName}${cityName}${areaName}${townName}${detailedAddress}` : ''
                return content ? (
                    <Popover content={content}>
                        <span style={{ cursor: 'pointer' }}>{content}</span>
                    </Popover>
                ) : (
                    '--'
                )
            }
        },
        {
            title: '项目编号',
            dataIndex: 'projectCode',
            width: 200,
            render: (value, record: any, index) => {
                const { projectCode, name, participationMode, projectType, contractUnitName, executiveSubjectName, opptyProjectAddressDTOS } = record.projectInfoDTO ?? {}
                let title = ''
                opptyProjectAddressDTOS?.map((i: any) => {
                    const { provinceName, cityName, downtownName, detailAdress } = i
                    const newTitle = `${provinceName ?? ''}${cityName ?? ''}${downtownName ?? ''}${detailAdress ?? ''}`
                    title = title.length > 0 ? `${title},${newTitle}` : newTitle
                })

                return <>
                    {
                        projectCode ? <Tooltip
                            styles={{
                                root: {
                                    minWidth: '600px',
                                    maxWidth: '200px'
                                },
                                body: {
                                    color: '#333'
                                }
                            }}
                            // mouseLeaveDelay={1000}
                            color='#fff'
                            title={
                                <div style={{ padding: '12px' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '16px' }}>项目基本信息</div>
                                    <Divider style={{ margin: '10px 0' }}></Divider>
                                    <Row gutter={[0, 10]} className="descri-info">
                                        <DescriItem label="项目编码">{projectCode ?? ''}</DescriItem>
                                        <DescriItem label="项目名称">{name ?? ''}</DescriItem>
                                        <DescriItem label="总部参与方式">
                                            {participationMode ? dict.oppty_participation_mode?.[participationMode] ?? '' : ''}
                                        </DescriItem>
                                        <DescriItem label="项目类型">{projectType ? dict.oppty_project_type?.[projectType] ?? '' : ''}</DescriItem>
                                        <DescriItem label="合同单位">{contractUnitName ?? ''}</DescriItem>
                                        <DescriItem label="执行单位">{executiveSubjectName ?? ''}</DescriItem>
                                        <DescriItem span={24} label="项目地址">
                                            {title}
                                        </DescriItem>
                                    </Row>
                                </div>
                            }>
                            <Typography.Link>{projectCode ?? ''}</Typography.Link>
                        </Tooltip> : <>--</>
                    }
                </>
            },
        },
        {
            title: '订单类型',
            dataIndex: 'orderType',
            render: val => dict.order_type[val] ?? '',
            width: 100,
        },
        {
            title: '型号',
            dataIndex: 'commodityModel',
            width: 366,
        },
        {
            title: '商品编码',
            dataIndex: 'commodityCode',
            width: 150,
        },
        {
            title: '价格(元)',
            dataIndex: 'commodityPrice',
            width: 150,
            align: 'right',
            render: (text: number, record: any) => {
                const price =
                    (text && !record.estimatedPrice && !record.officialPrice && text) || //  【性质=正式】则来源其【批复单价】
                    (record.estimatedPrice && record.refundedSupplemented !== true && text) || //  【性质=预估&未完成退补】则来源其【预估单价】并显示【预估】标签
                    (record.estimatedPrice && record.refundedSupplemented === true && record.officialPrice) //  【性质=预估&完成退补】则来源其关联【正式】价格申请单的
                const num = record.hasPriceVisible ? isNumber(price) ? `￥${toPrice(price)}` : '' : '￥--.--'
                const config: Record<string, boolean> = {
                    1: approvalConfig.deliveryInfoType === 1,
                    2: approvalConfig.deliveryInfoType === 2,
                    3: approvalConfig.deliveryInfoType === 3
                }
                const values: Record<string, string> = {
                    1: num,
                    2: approvalConfig.isNotNeedToPay === true ? '--' : num,
                    3: num
                }
                // console.log(price, num, config, values)
                return <div style={{ display: 'flex', justifyContent: 'end' }}>
                    {
                        record.isEstimatedPrice ?
                            <div className='estimatedTip'>预估</div>
                            : <div></div>
                    }
                    {
                        record.refundedSupplemented === true && record.officialPrice ?
                            <Tooltip title={<span style={{ color: '#000000' }}>{`预估价：${record.hasPriceVisible
                                ? isNumber(record.estimatedPrice)
                                    ? '￥' + toPrice(record.estimatedPrice)
                                    : ''
                                : '￥--.--'}`}</span>} color={'#ffffff'}>
                                <div className='estimatedTips'>已退补</div>
                            </Tooltip>
                            : <div></div>
                    }
                    <div style={{ color: '#F1761C' }}>
                        {Object.keys(config)
                            .map(key => config[key] && values[key])
                            .find(e => e)}
                    </div>
                </div>
            }
        },
        {
            title: '价格类型',
            dataIndex: 'commodityPriceType',
            width: 250,
            render: (value: number, record: any) => {
                const { specifiedPriceName, specifiedPriceType, sceneType, priceApplicationPriceCode } = record ?? {}
                const config: Record<string, boolean> = {
                    0: (record.hasPriceVisible && record.commodityPrice === null && approvalConfig.deliveryInfoType === 2) || record.commodityPriceType === null,
                    1: !!sceneType,
                    2: !!(specifiedPriceName && specifiedPriceType),
                    3: value === 1
                }

                const values: Record<string, any> = {
                    0: '--',
                    1: `${dict?.finance_price_application_scene_type[sceneType ?? '']
                        }申请单（${priceApplicationPriceCode}）`,
                    2: (
                        <>
                            {dict?.commodity_price_type[specifiedPriceType ?? '']}(
                            {showStringByLength(specifiedPriceName ?? '', 6)})
                        </>
                    ),
                    3: dict?.commodity_price_type[value ?? '']
                }
                const val = Object.keys(config)
                    .map(key => config[key] && values[key])
                    .find(e => e) ?? '--'
                return <OverLine overLine={1}>{val as string}</OverLine>
            }
        },
        {
            title: '生产用编码',
            dataIndex: 'productionCode',
            width: 150,
            render: (val: string) => (val ? val : '--'),
        },
         {
			title: '是否标品',
			width: 160,
			dataIndex: 'commodityAttribute',
			render: value => {
				return value ? dict?.commodity_attribute?.[value] ?? '--' : '--'
			}
		},
		...(hasCustomizeColumn
			? [
					{
						title: '是否定制',
						width: 160,
						dataIndex: 'isCustomize',
						render: (value: number) => {
							if (!isNumber(value)) {
								return '--'
							}
							return value ? '定制' : '非定制'
						}
					}
			  ]
			: []),
        {
            title: '下单时间',
            dataIndex: 'orderTime',
            width: 160,
            render: (text: number) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
        },
        {
            title: '交货时间',
            dataIndex: 'deliveryTime',
            width: 160,
            render: (text: number) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
        },
        {
            title: '排产时间',
            dataIndex: 'productionScheduleDate',
            width: 160,
            render: (text: number) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
        },
        {
            title: '排产批次号',
            dataIndex: 'productionScheduleBatchNum',
            width: 120,
            render: (val: string) => (val ? val : '--'),
        },
        {
            title: '排产基地',
            dataIndex: 'productionBase',
            width: 120,
            render: (val: string) => (val ? dict.order_warehouse_info?.[val] : '--'),
        },
        {
            title: '发货批次号',
            dataIndex: 'deliveryBatchNum',
            width: 150,
            // render: (val: string) => (val ? val : '/')
            render: (val: string, record: any, index: number) =>
                <Form.Item name={[index, 'deliveryBatchNum']}>
                    <Input maxLength={8} placeholder="请输入" disabled={isEditBatchNum === false || approvalConfig.deliveryInfoType === 2}></Input>
                </Form.Item>
        },
        {
            title: '下单数量',
            dataIndex: 'orderCommodityTotalQty',
            render: (val: number) => (val ? val : 0),
            width: 120,
        },
        {
            title: '发货基地',
            dataIndex: 'warehouseCode',
            width: 180,
            render: (val: string) => {
                return (
                    <>
                        {
                            deliveryType === '6' ?
                                <div>
                                    <div>{externalWarehouseName ? `${externalWarehouseCode}-${externalWarehouseName}` : '/'}</div>
                                    {
                                        externalWarehouseName ? <></> : isShowError && <div style={{ color: '#ff4d4f' }}>发货单基地不能为空</div>
                                    }
                                </div>
                                :
                                <div>
                                    <div>{val ? (dict.order_warehouse_info ? `${val}-${dict.order_warehouse_info?.[val]}` : '/') : '/'}</div>
                                    {
                                        val ? <></> : isShowError && <div style={{ color: '#ff4d4f' }}>发货单基地不能为空</div>
                                    }
                                </div>
                        }
                    </>
                )
            }
        },
        {
            title: '已申请发货数量',
            dataIndex: 'requestedShipmentQty',
            render: (val: number) => (val ? val : 0),
            width: 130,
        },
        {
            title: '本次申请数量',
            dataIndex: 'commodityQty',
            render: (val: number) => (val ? val : 0),
            width: 130,
        },
        // {
        //     title: '总库存',
        //     dataIndex: 'zongkucun',
        //     width: 120,
        //     render: (val: number, record: any) => {
        //         let total = 0
        //         if(record?.wareHouses){
        //             for(let item of record?.wareHouses){
        //                 total += item.stockQuantity
        //             }
        //         }
        //         return(
        //             <span>{total}</span>
        //         )
        //     }
        // },
        // {
        //     title: '排产数量',
        //     dataIndex: 'totalScheduledQuantity',
        //     width: 120,
        //     render: (val: number, record: any) => {
        //         return (
        //             <Button type="link" onClick={() => {
        //                 getStockNum('', record?.batchNum ,record.commodityCode, record?.commodityModel, supplierOutletsId)
        //             }}>{val}</Button>
        //         )
        //     }
        // },
        {
            title: '库存',
            dataIndex: 'wareHoses',
            render: wareHoses
        },
        // ...wareHoses,
        {
            title: '完工数量',
            dataIndex: 'completionQty',
            width: 120,
            render(value, record, index) {
                return record.productionScheduleDate ? (value ?? '--') : '--'
            },
        },


    ]
    return isEdit ? columnsDTOList : columnsDTOList.filter((i: any) => i?.dataIndex !== 'operation')
}

export const schemaModal: Schema = {
    type: 'object',
    displayType: 'row',
    properties: {
        baseDelivery: {
            type: 'number',
            title: '发货基地',
            placeholder: '请选择发货基地',
            widget: 'select',
            required: true,
            props: {
                allowClear: true,
                options: dict.map?.order_warehouse_info.map((item: {
                    label: string
                    value: string | number
                    isDefaulted: boolean
                }) => {
                    item.label = `${item.label}-${item.value}`
                    return item
                })
            },
            fieldCol: 18
        },
    }
}

export const batchNumSchema: Schema = {
    type: 'object',
    displayType: 'row',
    properties: {
        deliveryBatchNum: {
            type: 'string',
            title: '发货批次号',
            placeholder: '请输入',
            widget: 'input',
            max: 8
        }
    }
}

const returnZero = (value: number | string) => {
    return (value !== void 0) && (Number(value) > 0) ? Number(value) : 0
}

export const outputSchedule: ColumnsType<ModalDataType> = [
    {
        title: '当天生产',
        dataIndex: 'dailyProduction',
        render(value, record, index) {
            return value === null ? '/' : returnZero(value)
        },
    },
    {
        title: '次日生产',
        dataIndex: 'nextDayProduction',
        render(value, record, index) {
            return value === null ? '/' : returnZero(value)
        },
    },
    {
        title: '三天生产',
        dataIndex: 'threeDayProduction',
        render(value, record, index) {
            return value === null ? '/' : returnZero(value)
        },
    },
    {
        title: '七天生产',
        dataIndex: 'sevenDayProduction',
        render(value, record, index) {
            return value === null ? '/' : returnZero(value)
        },
    },
]

export const wareHosesOutputSchedule: ColumnsType<ModalDataType> = [
    {
        title: '商品编码',
        dataIndex: 'commodityCode',
    },
    {
        title: '库存数量',
        dataIndex: 'stockQuantity',
        render(value, record, index) {
            return value === null ? '/' : returnZero(value)
        },
    },
    ...outputSchedule,
]

export const getStockDetailColumns = (isErp: boolean) => {
    const columns: ColumnsType<IStockData> = [
        {
            title: '商品编码',
            dataIndex: 'commodityCode'
        },
        {
            title: '可销售库存',
            dataIndex: 'sellableQuantity'
        },
        {
            title: '发货单占用库存',
            dataIndex: 'occupancyQuantity'
        },
        ...isErp === true ? [
            {
                title: '现有库存',
                dataIndex: 'erpFinanceQuantity'
            }
        ] : [
            {
                title: '良品库存',
                dataIndex: 'financeQuantity'
            },
            {
                title: '锁定库存',
                dataIndex: 'assignedQuantity'
            }]

    ]
    return columns
}
