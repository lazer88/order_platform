import AsyncButton from "@shared/src/components/async-button"
import OverLine from "../../components/overLine"
import { DatePicker, Form, Input, InputNumber, Select, Space, Table, Tooltip, Typography } from "antd"
import dayjs from "dayjs"
import Decimal from "decimal.js"
import Template from "@/components/template"
import SearchCode from "@/views/consult/consult-price/common/approval/components/search-code"
import { ExclamationCircleOutlined } from '@ant-design/icons'
import FileShow from "@/components/file-show"
import { downLoadfile } from "@/api/consult/price/uncoded"
import { downLoadFileFromID, downloadFileFromUrl } from '../../utils/index'
import { ColumnsType } from "antd/es/table"
import { downLoadSelectReport } from "@/api/consult/price/device"

export const uncodedMaterialColumn = [
    {
        title: '物料名称',
        width: 180,
        required: true,
        line: 2,
        dataIndex: 'materialName',
        maxLength: 100
    },{
        title: '物料类型',
        width: 180,
        required: true,
        widget: 'select',
        dataIndex: 'materialType',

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
            showReferModal,
            editableFieldTags,
            type,
            editingKey,
            save,
            onCancel,
            status,
            applyPrice,
            hasPricingFlag,
            dict,
            ifOms,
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
            {
                title: '引用咨询单',
                width: 180,
                dataIndex: 'consultItemCode',
                render: (_: string, record: any) => {
                    return _ ? ifOms? <Typography.Link onClick={() => showReferModal(record.sourceType, record.consultId, record.otherConsultProcessInstanceId)}> {_}</Typography.Link>: _ : '--'
                }
            },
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
                            const val = item.widget == 'select' ? dict['consult_price_material_type']?.find((o:any) => o.value == _)?.label : _
                            return (
                                editable ?
                                    <Form.Item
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
                                            item.widget == 'inputNumber' ?
                                                <InputNumber min={1} max={99999} controls={false} precision={0} placeholder="请输入" />
                                                : item.widget == 'select' ?
                                                    <Select placeholder="请选择" options={dict['consult_price_material_type']||[]} disabled={['物料类型'].includes(item.title) && !!record?.consultItemCode} />
                                                    :
                                            <Input placeholder="请输入" maxLength={item.maxLength} disabled={['单位', '物料名称'].includes(item.title) && !!record?.consultItemCode}/>
                                        }   
                                    </Form.Item>:_ ? item.line?
                                        <OverLine overLine={item.line}>{_}</OverLine>: val
                                                : '--'
                                
                            )
                        }
                    }))
                .filter(Boolean)
        ]
    }

export const ProjectInfo = [
        {
	    	label: '总部参与方式',
			key: 'participationMode',
			span: 1,
			render: (val: any,dict: any) => val ? Array.isArray(dict.oppty_participation_mode) ?dict.oppty_participation_mode?.find((o:any) => o.value ==val).label: dict.oppty_participation_mode?.[val] : '--'
		},
        {
            label: '是否改造项目',
            key: 'isRenovationProject',
            span: 2,
            render: (_: number, { }, val: any) => {
                const item = val && { 1: '是',0: '否' }[_]
                return item || '--'
            }
        },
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
            span: 2,
            render: (val: any) => {
                const value = val[0]
                return !!value
                    ? `${value?.provinceName} ${value?.cityName} ${value?.downtownName} ${value?.detailAdress}`
                    : '/'
            }
        },
        {
            label: '建筑面积(㎡)',
            key: 'floorArea'
        },
        {
            label: '空调面积(㎡)',
            span: 2,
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
                return item || '--'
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
                return val ? item : '--'
            }
        },
    ]
    export const approveConsultColumn = (params: any) => {
    const {
        dict,
        tabName,
        visibleFieldTags,
        uneditableFieldTags,
        editableFieldTags,
        type,
        status,
        setTabs,
        expandedRowKeys,
        tips,
        setTips,
        applyPrice,
        hasPricingFlag,
        showReferModal,
        form,
        ifOms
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
                        <Form.Item name={'signalCode'} hidden initialValue={record.signalCode}>
                            <Input />
                        </Form.Item>
                        <Form.Item name={'warningMsg'} hidden initialValue={record.warningMsg}>
                            <Input />
                        </Form.Item>
                        {index + 1}
                    </>
                )
            }
        },
        {
            width: 200,
            title: '操作',
            render: (_: any, record: any, index: number) => {
                const _setExpandedRowKeys = () => {
                    if (expandedRowKeys.filter((s: number[]) => s === record.id).length) {
                        setTabs({ expandedRowKeys: expandedRowKeys.filter((s: number[]) => s !== record.id) })
                    } else {
                        setTabs({ expandedRowKeys: [...expandedRowKeys, record.id] })
                    }
                }
                return record.isCustomize == 1 ||
                    record.customItemList?.length > 0 ||
                    (editableFieldTags?.includes('applyPricing') &&
                        !record.hasPricingFlag &&
                        uneditableFieldTags?.includes('materialDetailList')) ? (
                    <Space>
                        {record.isCustomize == 1 && (
                            <Typography.Link onClick={e => _setExpandedRowKeys()}>
                                {expandedRowKeys.filter((n: number) => n === record.id).length ? '收起' : '加减物料'}
                            </Typography.Link>
                        )}
                        {record.customItemList?.length > 0 && (
                            <Tooltip
                                color={'#ffffff'}
                                title={
                                    <Table
                                        dataSource={record.customItemList}
                                        columns={[
                                            { title: '非标点', dataIndex: 'name', width: 190 },
                                            { title: '非标点说明', dataIndex: 'instruction', width: 220 }
                                        ]}
                                        pagination={false}
                                    />
                                }
                            >
                                <Typography.Link>非标点</Typography.Link>
                            </Tooltip>
                        )}
                        {editableFieldTags?.includes('applyPricing') &&
                            record.applyPricingStatus == 1 &&
                            uneditableFieldTags?.includes('materialDetailList') && (
                                <AsyncButton type='link' onClick={async () => { await applyPrice() }}>申请核价</AsyncButton>
                            )}
                    </Space>
                ) : (
                    '--'
                )

            }
        },
        ...ifOms?[{
            title: '核价申请状态',
            width: 140,
            dataIndex: 'applyPricingStatus',
            render: (_: number | undefined) => _ ? dict['consult_price_apply_pricing_status'].find((i: { label: string; value: number }) => i.value == _)?.label : '--'
        }] : [],
        {
            title: '引用咨询单',
            width: 180,
            dataIndex: 'consultCode',
            render: (_: string, record: any) => {
                const code = tabName == 'device'? record.consultCode : record.consultItemCode
                return code ? ifOms? <Typography.Link onClick={() => showReferModal(record.sourceType, record.consultId, record.otherConsultProcessInstanceId)}> {code}</Typography.Link>: code : '--'
            }
        },
        ...tabName == 'device' ? [
        {
            title: '选型报告',
            width: 242,
            dataIndex: 'selectionReportFileName',
            render: (_: any, data: any) => {
                return <Template open={!!_} fillers={'--'}>
					<FileShow
                        onClick={(e) => handleDownloadFileFromUrl(data.id, _, downLoadSelectReport )}
                        showNum={1}
                        file={[{name: _, id: data.id }]}
                        width={'240px'}
                    ></FileShow>
				</Template>
            }
        },
        {
            title: '类目',
            width: 300,
            dataIndex: 'categoryPathName',
            render: (_: string) => _ || '--'
        },{
            title: '商品型号',
            dataIndex: 'model',
            width: 180,
        },] : [{
            title: '物料名称',
            dataIndex: 'model',
            width: 180,
            render: (_: string) => _ || '--'
        }],
        {
            title: '商品编码',
            dataIndex: 'commodityCode',
            width: 180,
            render: (_: string) => _ || '--'
        },
        {
            title: '单位',
            width: 90,
            dataIndex: 'unit',
        },
        {
            title: '生产用编码',
            width: 200,
            dataIndex: 'commodityProductionCode',
            render: (_: string, record: any, index: number) => (
                tabName == 'device' ?
                    <Form.Item shouldUpdate>
                        {({ getFieldValue }) => {
                            const msg = getFieldValue('warningMsg')
                            return editableFieldTags?.includes('materialDetailList') && record.isCustomize !== 1 ? (
                                <><Form.Item
                                    name={'commodityProductionCode'}
                                    initialValue={_}
                                    rules={[
                                        { required: true, message: '请输入生产用编码' },
                                        {
                                            validator: async (_: any, value: string) => {
                                                const reg = /[^a-zA-Z0-9]/g
                                                if (value && reg.test(value)) {
                                                    throw new Error('请输入英文或数字')
                                                }
                                                return true
                                            }
                                        },
                                        {
                                            validator: async (_: any, value: string) => {
                                                if (value && tips) {
                                                    throw new Error(tips)
                                                }
                                                return true
                                            }
                                        }
                                    ]}
                                >
                                    <SearchCode
                                        consultId={record.id}
                                        onSetModel={(e: any) => {
                                            form.setFieldsValue({ signalCode: e.signalCode, warningMsg: e.warningMsg })
                                            setTips(e.tipMsg)
                                        }}
                                    />
                                </Form.Item>
                                    {msg && <Typography.Text type="warning"><ExclamationCircleOutlined style={{ color: '' }} />{msg}</Typography.Text>}
                                </>
                            ) : (
                                <>{_} {msg && <div><Typography.Text type="warning"><ExclamationCircleOutlined style={{ color: '' }} />{msg}</Typography.Text></div>}</> || '--'
                            )
                        }}
                    </Form.Item>
                    : _
            )
        },
        ...tabName !== 'device' ? [{
            title: '物料类型',
            dataIndex: 'materialType',
            width: 90,
            render:(_:number) => dict['consult_price_material_type']?.find((o:any) => o.value == _)?.label
        }]: [],
        ...tabName == 'device' ? [{
            title: '是否定制',
            dataIndex: 'isCustomize',
            width: 150,
            render: (_: number) => {
                return _ == 1 ? '定制' : '非定制'
            }
        }] : [],
        {
            title: '数量',
            width: 130,
            dataIndex: 'qty'
        },
        ...(hasPricingFlag
            ? [
                {
                    title: '核价申请时间',
                    width: 150,
                    dataIndex: 'pricingApplyTime',
                    render: (_: number) => _ ? dayjs(_).format('YYYY-MM-DD HH:mm:ss') : '--'
                },
                {
                    title: '核价进度',
                    width: 130,
                    dataIndex: 'pricingTask'
                }
            ]
            : []),
        ...(visibleFieldTags
            ? [
                {
                    title: '财务部答复单价（元）',
                    dataIndex: 'financeDeptRepliedPrice',

                },
                {
                    title: '业务部门财务答复单价（元）',
                    dataIndex: 'businessDeptFinanceRepliedPrice',

                },
                {
                    title: '价格类型',
                    dataIndex: 'priceType',
                    widget: <Input maxLength={100} placeholder="请输入" />
                },
                {
                    title: '核价日期',
                    dataIndex: 'pricingFinishedDate',
                    widget: (
                        <DatePicker
                            disabledDate={current => {
                                return current && current > dayjs().endOf('day')
                            }}
                        />
                    )
                },
                {
                    title: '业务部门业务答复单价（元）',
                    dataIndex: 'businessDeptBusinessRepliedPrice',
                }
            ]
                .map(
                    item =>
                        visibleFieldTags?.includes(item.dataIndex) && {
                            ...item,
                            title: (
                                <>
                                    {type === 'edit' && editableFieldTags?.includes(item.dataIndex) && (
                                        <span style={{ color: '#FF5F67' }}> * </span>
                                    )}
                                    {item.title}
                                </>
                            ),
                            width: 290,
                            render: (_: number, record: any) => {
                                const allowEdit = type === 'edit' && editableFieldTags?.includes(item.dataIndex)
                                return (
                                    <Template
                                        open={allowEdit}
                                        fillers={
                                            _ ? item.dataIndex == 'pricingFinishedDate' && _
                                                ? dayjs(_)?.format('YYYY-MM-DD')
                                                :
                                                !item.widget ?
                                                    `${_} (总价：${new Decimal(_).mul(new Decimal(record.qty))})`
                                                    : _
                                                : '--'
                                        }
                                    >
                                        <Form.Item shouldUpdate>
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
                                                    {item.widget || (
                                                        <InputNumber
                                                            style={{ width: '150px' }}
                                                            min={0.01}
                                                            placeholder="请输入"
                                                            max={99999999.99}
                                                            precision={2}
                                                            controls={false}
                                                        />
                                                    )}
                                                </Form.Item>
                                                    {!item.widget ? !!price ? `(总价：${new Decimal(price).mul(new Decimal(record.qty))})` : '--' : ''}
                                                </>
                                                )
                                            }}
                                        </Form.Item>
                                    </Template>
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
            : [])
    ]
    }
const handleDownloadFile = ((fileId: number, name: any, fn: Function) => {
    downLoadFileFromID(fileId, name, fn)
})
const handleDownloadFileFromUrl = ((fileId: number, name: any, fn: Function) => {
    fn(fileId).then((res: any) => {
        downloadFileFromUrl(res.data)
    })
})
export const ConsultInfo =(type: string) => [
	{
		label: '关联项目',
        key: 'projectInfo',
        render: (_: any)=> _?.opptyInfoName || '--'
	},
	{
		label: '项目编号',
        key: 'projectInfo',
        render: (_: any)=> _?.projectCode || '--'
    },
    ...type == 'device'? [{
        label: '询价说明',
        key: 'inquiryDescription'
    }]: [
	{
		label: '项目地址',
        key: 'projectInfo',
        render: (_: any) => {
            return _?.opptyProjectAddressVOS?.length> 0 ?
                _.opptyProjectAddressVOS?.map((name:any) => `${name?.provinceName ?? ''}${name?.cityName ?? ''}${name?.downtownName ?? ''}${name?.detailAdress ?? ''}`).join('、')
                : '--'
        }
	},
	{
		label: '询价周期（天）',
		key: 'inquiryCycle',
	},
	{
		label: '项目周期（天）',
		key: 'projectCycle'
	},
	{
		label: '项目询价批次',
		key: 'projectInquiryBatch'
	},
	{
		label: '询价类型',
        key: 'inquiryType',
        render: (_: number, data: any, dict: any) => {
            return dict?.consult_price_wbm_inquiry_type?.[_]
        }
	},
	{
		label: '附件',
        key: 'attachmentFile',
        render: (_: any, data: any) => {
            return <Template open={!!_} fillers={'--'}>
					<FileShow
                        onClick={(e) => handleDownloadFile(e.id, data.attachmentFileName, downLoadfile)}
                        showNum={1}
                        file={_?.map((o:any) => ({name: o.fileName, id: o.id}))}
                        width={'360px'}
                    ></FileShow>
				</Template>
        }
    },
    {
		label: '',
		key: 'inquiryCycle1',
        render: (_: any) => { }
	}]
]

export const StatusColorConfig: { [key: number]: string } = {
    21: '#F3B617', // 待提交
    90: '#45AF2E', // 已完结
    23: '#F03C3C', // 已驳回
    165: '#503FA6', // 答复中
    130: '#503FA6' // 已接单
}


export const querySchema: {[key: string]: object} = {
    'device': {
        model: {
            type: 'string',
            title: '商品型号',
            max: 100,
            placeholder: '请输入商品型号'
        },
        commodityCode: {
            type: 'string',
            title: '商品编码',
            max: 100,
            placeholder: '请输入商品编码'
        }
    },
    'coded': {
        model: {
            type: 'string',
            title: '物料名称',
            max: 100,
            placeholder: '请输入物料名称'
        },
        commodityCode: {
            type: 'string',
            title: '商品编码',
            max: 100,
            placeholder: '请输入商品编码'
        },
        commodityProductionCode: {
            type: 'string',
            title: '生产用编码',
            max: 100,
            placeholder: '请输入生产用编码'
        }
    },
    'uncoded': {
        materialName: {
            type: 'string',
            title: '物料名称',
            max: 100,
            placeholder: '请输入物料名称'
        },
    }
}

const columnConfig:(dict:any)=> Record<string, ColumnsType> = (dict)=>({
    'device': [
        {
            title: '选型报告',
            width: 242,
            dataIndex: 'selectionReportFileName',
            render: (_: any, data: any) => {
                return <Template open={!!_} fillers={'--'}>
                    <FileShow
                        onClick={(e) => handleDownloadFileFromUrl(data.id, _, downLoadSelectReport)}
                        showNum={1}
                        file={[{ name: _, id: data.id }]}
                        width={'240px'}
                    ></FileShow>
                </Template>
            }
    },
    {
        title: '类目',
        dataIndex: 'categoryPathName',
        render: _ => _ || '--'
    },
    {
        title: '商品型号',
        dataIndex: 'model'
    },
    {
        title: '商品编码',
        dataIndex: 'commodityCode',
        render: _ => _ || '--'
    },
    {
        title: '生产用编码',
        dataIndex: 'commodityProductionCode',
        render: _ => _ || '--'
    },
    {
        title: '是否定制',
        dataIndex: 'isCustomize',
        render: _ => {
            return _ == 1 ? '定制' : '非定制'
        }
    },
    {
        title: '数量',
        dataIndex: 'qty'
    }],
    'coded': [{
        title: '物料名称',
        dataIndex: 'model'
    },
    {
        title: '物料类型',
        dataIndex: 'materialType',
        render: (_) => dict['consult_price_material_type']?.[_]
    },
    {
        title: '商品编码',
        dataIndex: 'commodityCode',
        render: _ => _ || '--'
    },
    {
        title: '生产用编码',
        dataIndex: 'commodityProductionCode',
        render: _ => _ || '--'
    }, {
        title: '单位',
        dataIndex: 'unit',
    }, {
        title: '数量',
        dataIndex: 'qty',
    }],
    'uncoded':  uncodedMaterialColumn.map(item => ({
        title: item.title,
        dataIndex: item.dataIndex,
        width: item.line == 2?290:item.line == 3? 480: 200,
        render: (_, record) => {
            const val = item.widget == 'select' ? dict['consult_price_material_type']?.[_] : _
            return _ ? item.line ?
                <OverLine overLine={item.line}>{val}</OverLine> : val
                : '--'
        }
    }))
})
export const viewConsultColumn = (params: any): ColumnsType<any> => {
    const { dict, type, setTabs, expandedRowKeys, tabName } = params
    return [
        {
            title: '序号',
            width: 70,
            render: (_, record, index) => index + 1
        },
        ...tabName == 'device'?[{
            width: 120,
            title: '操作',
            render: (_, record, index) => {
                const _setExpandedRowKeys = () => {
                    if (expandedRowKeys.filter((s: number[]) => s === record.id).length) {
                        setTabs({ expandedRowKeys: expandedRowKeys.filter((s: number[]) => s !== record.id) })
                    } else {
                        setTabs({ expandedRowKeys: [...expandedRowKeys, record.id] })
                    }
                }
                return (
                    <Space>
                        {/* {record.sourceType > 1 && ( */}
                        {record?.isCustomize === 1 && (
                            <Typography.Link onClick={e => _setExpandedRowKeys()}>
                                {expandedRowKeys.filter((n: number) => n === record.id).length ? '收起' : '加减物料'}
                            </Typography.Link>
                        )}
                        {record.customItemList?.length > 0 && (
                            <Tooltip
                                color={'#ffffff'}
                                title={
                                    <Table
                                        dataSource={record.customItemList}
                                        columns={[
                                            { title: '非标点', dataIndex: 'name', width: 90 },
                                            { title: '非标点说明', dataIndex: 'instruction', width: 120 }
                                        ]}
                                        pagination={false}
                                    />
                                }
                            >
                                <Typography.Link>非标点</Typography.Link>
                            </Tooltip>
                        )}
                    </Space>
                )
            }
        }] as  ColumnsType<any>: [],
        ...(type == 'consult'
            ? [
                {
                    title: '询价单号',
                    dataIndex: 'code',
                    width: 180,
                    render: (_: string) => _ || '--'
                },
                {
                    title: '状态',
                    dataIndex: 'status',
                    width: 120,
                    render: (_: number, record: any) => {
                        const obj: { [key: number]: string } = {
                            21: '#F3B617', // 待提交
                            90: '#45AF2E', // 已完结
                            23: '#F03C3C', // 已驳回
                            165: '#503FA6', // 答复中
                            130: '#503FA6' // 已接单
                        }
                        return (
                            <div>
                                <span style={{ color: obj[_], fontWeight: 600 }}>
                                    {dict?.consult_order_price_status[_]}
                                </span>
                                {(_ == 165 || _ == 130) && (
                                    <div style={{ fontSize: '12px', color: 'rgb(102, 102, 102)' }}>
                                        ({record?.processInstanceName || '-'})
                                    </div>
                                )}
                            </div>
                        )
                    }
                }
            ]
            : []),
        {
        title: '引用咨询单',
        dataIndex: 'consultItemCode',
        width: 200,
        render: _ => _ || '--'
    },
        ...columnConfig(dict)[tabName] ?? []
        // {
        // 	title: '询价结果单价（元）',
        // 	dataIndex: 'inquiryResultsPrice',
        // 	render: _ => _ || '--'
        // }
    ]
}