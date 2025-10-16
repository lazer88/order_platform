import AsyncButton from "@shared/src/components/async-button"
import OverLine from "../../components/overLine"
import { Form, Input, InputNumber, Space, Typography } from "antd"
import dayjs from "dayjs"
import Decimal from "decimal.js"

export const uncodedMaterialColumn = [
    {
        title: '物料名称',
        width: 180,
        required: true,
        line: 2,
        dataIndex: 'materialName',
        maxLength: 100

    }, {
        title: '标书品牌指定范围',
        line:2,
        dataIndex: 'bidDocumentBrandScope',
        maxLength: 100
    }, {
        title: '型号',
        line:2,
        dataIndex: 'model',
        maxLength: 100
    }, {
        title: '产地',
        line:2,
        dataIndex: 'origin',
        maxLength: 100
    }, {
        title: '单位',
        required: true,
        maxLength: 20,
        line: 1,
        dataIndex: 'unit'
    }, {
        title: '数量',
        required: true,
        widget: 'inputNumber',
        dataIndex: 'qty',
        max: 99999,
        default: 1
    }, {
        title: '产品参数、质保、配件要求',
        dataIndex: 'productParamsWarrantyAccessoryRequirements',
        maxLength: 500,
        line: 3,
    }, {
        title: '标书或答疑中对产品检测报告及厂家资质要求',
        maxLength: 400,
        line: 3,
        dataIndex: 'productTestingReportManufacturerQualification'
    }, {
        title: '同类项目使用的品牌及厂商及型号',
        maxLength: 100,
        line: 2,
        dataIndex: 'similarProjectUseBrandManufacturerModel'
    }, {
        title: '是否有货期要求及货期多久',
        maxLength: 100,
        line: 2,
        dataIndex: 'deliveryRequirementsAndDeliveryCycle'
    }, {
        title: '配送地址',
        line: 2,
        maxLength: 100,
        dataIndex: 'deliveryAddress'
    }, {
        title: '备注',
        maxLength: 500,
        line: 3,
        dataIndex: 'materialRemark'
    }]


    export const approveUncodedConsultColumn = (params: any) => {
        const {
            visibleFieldTags,
            uneditableFieldTags,
            editableFieldTags,
            type,
            editingKey,
            save,
            onCancel,
            status,
            applyPrice,
            hasPricingFlag,
            tabName,
            onSetEdit
        } = params
    
        return [
            {
                title: '序号',
                width: 70,
                render: (_: any, record: any, index: number) => {
                    return (
                        <>
                            <Form.Item name={'consultPriceItemId'} hidden initialValue={record.id}>
                                <Input />
                            </Form.Item>
                            {index + 1}
                        </>
                    )
                }
            },
            {
                width: 250,
                title: '操作',
                render: (_: any, record: any, index: number) => {
                    const editable = record.id == editingKey
                    return (
                        <Space>
                            {record.wbmPricingRecordFlag && editableFieldTags?.includes('materialInfo') && (
                                !editable ? (<Typography.Link onClick={e => onSetEdit(record.id)}>
                                    编辑
                                </Typography.Link>)
                            : (
                                <Space>
                                    <Typography.Link onClick={() => save(record.id)}>保存</Typography.Link>
                                    <Typography.Link onClick={() => onCancel(record.id)}>取消</Typography.Link>
                                </Space>
                            ))}
                        
                            {editableFieldTags?.includes('applyPricing') &&
                                record.wbmPricingRecordFlag && !editable &&
                                (
                                    <AsyncButton type='link' onClick={async () => { await applyPrice() }}>申请核价</AsyncButton>
                                )}  
                        </Space>
                    )
                }
            },
            ...(hasPricingFlag
                ? [{
                    title: '核价受理编码',
                    width: 180,
                    dataIndex: 'pricingAcceptanceCode',
                    render: (_: string) => _ || '--'
                },
                {
                    title: '核价申请时间',
                    dataIndex: 'pricingApplyTime',
                    width: 130,
                    render: (_: number) =>_? dayjs(_).format('YYYY-MM-DD HH:mm:ss'): '--'
                },
                {
                    title: '核价申请人',
                    width: 180,
                    dataIndex: 'pricingApplicationUserName',
                    render: (_: string) => _ || '--'
                },
                {
                    title: '指派科室领导审批',
                    width: 180,
                    dataIndex: 'assignDeptLeaderUsername',
                    render: (_: string) => _ || '--'
                },
                {
                    title: '指定采购核价员邮箱号',
                    width: 220,
                    dataIndex: 'assignProcPricingUserEmail',
                    render: (_: string) => _ || '--'
                },
                {
                    title: '核价进度', 
                    width: 380,
                    dataIndex: 'pricingProcess',
                    render: (_: string, record: any) => <>
                        <OverLine overLine={1} popupText={record.approvalContent}>
                            <span style={{ color: record.pricingProcess == '已驳回' ? '#F03C3C' : record.pricingProcess == '已收档' ? '#45AF2E' : '#503FA6' }}>
                                {record.pricingProcess }</span>(审批意见: {record.approvalContent || '--'})
                        </OverLine>
                        <div>
                            更新时间: {record.processUpdateTime ? dayjs(record.processUpdateTime).format('YYYY-MM-DD HH:mm:ss') : '--'}
                        </div>
                    </>
                },
                {
                    title: '采购核价员核价说明',
                    width: 260,
                    dataIndex: 'procPricingUserComment',
                    render: (_: string) => _?<OverLine overLine={2}>{_}</OverLine>: '--'
                }
                ]
                : []),
            ...(visibleFieldTags
                ? [
                    {
                        title: '财务部答复单价（元）',
                        dataIndex: 'financeDeptRepliedPrice'
                    },
                    {
                        title: '业务部门财务答复单价（元）',
                        dataIndex: 'businessDeptFinanceRepliedPrice'
                    },
                    {
                        title: '业务部门业务答复单价（元）',
                        dataIndex: 'businessDeptBusinessRepliedPrice'
                    },
                    // {
                    // 	title: '价格类型',
                    // 	dataIndex: 'priceType',
                    // 	widget: <Input maxLength={100} placeholder="请输入" />
                    // },
                    // {
                    // 	title: '核价日期',
                    // 	dataIndex: 'pricingFinishedDate',
                    // 	widget: (
                    // 		<DatePicker
                    // 			disabledDate={current => {
                    // 				return current && current > dayjs().endOf('day')
                    // 			}}
                    // 		/>
                    // 	)
                    // },
                ]
                    .map(
                        item =>
                            visibleFieldTags?.includes(item.dataIndex) && {
                                ...item,
                                title: (
                                    <>
                                        {type === 'edit' && editableFieldTags?.includes(item.dataIndex) && <span style={{ color: '#FF5F67' }}> * </span>}
                                        {item.title}
                                    </>
                                ),
                                width: 190,
                                render: (_: number, record: any) => {
                                    const allowEdit = type === 'edit' && editableFieldTags?.includes(item.dataIndex)
                                    return (
                                        allowEdit ? <Form.Item shouldUpdate>
                                        {({ getFieldValue }) => {
                                            const price = getFieldValue(item.dataIndex)
                                            return (<><Form.Item
                                                name={item.dataIndex}
                                                rules={[
                                                    {
                                                        required: true,
                                                        message: `请${item.dataIndex == 'pricingFinishedDate' ? '选择' : '输入'
                                                            }${item.title}`
                                                    }
                                                ]}
                                                initialValue={_}
                                            >
                                                    <InputNumber
                                                        style={{ width: '150px' }}
                                                        min={0.01}
                                                        placeholder="请输入"
                                                        max={99999999.99}
                                                        precision={2}
                                                        controls={false}
                                                    />
                                            </Form.Item>
                                                { !!price ? `(总价：${new Decimal(price).mul(new Decimal(record.qty))})` : '--' }
                                            </>
                                            )
                                        }}
                                    </Form.Item>:_ ? item.dataIndex == 'pricingFinishedDate'
                                                    ? dayjs(_)?.format('YYYY-MM-DD')
                                                    : 
                                                        `${_} (总价：${new Decimal(_).mul(new Decimal(record.qty))})`
                                                        : '--'
                                    )
                                }
                            }
                    )
                    .filter(Boolean)
                : []),
            ...(status == 90 && visibleFieldTags?.includes('inquiryResultsPrice')
                ? [
                    {
                        title: '询价结果单价（元）',
                        dataIndex: 'inquiryResultsPrice',
                        render: (_: number, record: any) => _ ? `${_} (总价：${new Decimal(_).mul(new Decimal(record.qty))})` : '--'
                    }
                ]
                : []),
            ...uncodedMaterialColumn.map(
                item =>
                    ({
                        line: item.line,
                        dataIndex: item.dataIndex,
                        maxLength:item.maxLength,
                        title: (
                            <>
                                {type === 'edit' && editableFieldTags?.includes(item.dataIndex) && <span style={{ color: '#FF5F67' }}> * </span>}
                                {item.title}
                            </>
                        ),
                        // required: item.required && !!editingKey,
                        width: item.line == 2?290:item.line == 3? 480: 200,
                        render: (_: string, record: any) => {
                            const editable = record.id == editingKey
                            return (
                                editable?  <Form.Item
                                name={item.dataIndex}
                                rules={[
                                    {
                                        required: true,
                                        message: `请输入${item.title}`
                                    }
                                ]}
                                initialValue={_}
                            >
                                {
                                    item.widget == 'inputNumber' ? <InputNumber min={1} max={99999} controls={false} precision={0} placeholder="请输入" /> : <Input placeholder="请输入" maxLength={item.maxLength} />
                                }   
                            </Form.Item>:_ ? item.line?
                                        <OverLine overLine={item.line}>{_}</OverLine>:    _
                                                : '--'
                                
                            )
                        }
                    }))
                .filter(Boolean)
        ]
    }

    export const ProjectInfo = [
        {
            label: '客户名称',
            key: 'customerName'
        },
        {
            label: '商机编号',
            key: 'opptyInfoCode'
        },
        {
            label: '商机名称',
            key: 'opptyInfoName'
        },
        {
            label: '项目类型',
            key: 'projectType',
            render: (val: number, dict: any) => {
                const item = Array.isArray(dict.oppty_project_type)
                    ? dict?.oppty_project_type?.find((i: { label: string; value: number }) => i.value == val).label
                    : dict?.oppty_project_type?.[val]
                return item
            }
        },
        {
            label: '项目编号',
            key: 'projectCode'
        },
        {
            label: '项目名称',
            key: 'name'
        },
        {
            label: '合同单位',
            key: 'contractUnit'
        },
        {
            label: '业主单位',
            key: 'ownerName'
        },
        {
            label: '招标单位',
            key: 'tenderingUnit'
        },
        {
            label: '执行单位',
            key: 'executiveSubject'
        },
        {
            label: '执行单位联系人',
            key: 'executiveSubjectContactName'
        },
        {
            label: '执行单位联系方式',
            key: 'executiveSubjectContactNo'
        },
        {
            label: '行业大类',
            key: 'industryCategoryName'
        },
        {
            label: '行业细分',
            key: 'industrySegmentationName'
        },
        {
            label: '项目用途',
            key: 'projectUseName'
        },
        {
            label: '对口业务科室',
            key: 'correspondingBusinessDeptName'
        },
        {
            label: '项目地址',
            key: 'opptyProjectAddressVOS',
            render: (val: any) => {
                const value = val[0]
                return !!value
                    ? `${value?.provinceName} ${value?.cityName} ${value?.downtownName} ${value?.detailAdress}`
                    : '/'
            }
        },
        {
            label: '建筑面积',
            key: 'floorArea'
        },
        {
            label: '空调面积',
            key: 'airConditioningArea'
        },
        {
            label: '是否跨区',
            key: 'isCrossRegionType',
            render: (_: any, {}, val: any) => (val.crossRegionType == 1 || val.crossRegionType == 2 ? '是' : '否')
        },
        {
            label: '跨区类型',
            key: 'crossRegionType',
            render: (val: number, dict: any) => {
                const item = val && { 1: '跨市不跨司', 2: '跨司跨市' }[val]
                return item || '/'
            }
        },
        {
            label: '跨区结果',
            key: 'crossRegionApproveResult',
            render: (val: number, dict: any) => {
                const item = Array.isArray(dict.oppty_cross_regional_approval_result)
                    ? dict?.oppty_cross_regional_approval_result?.find(
                            (i: { label: string; value: number }) => i.value == val
                      )?.label
                    : dict?.oppty_cross_regional_approval_result?.[val]
                return val ? item : '/'
            }
        }
    ]
    