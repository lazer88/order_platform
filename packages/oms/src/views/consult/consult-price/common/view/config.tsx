import FileShow from "@/components/file-show"
import Template from "@/components/template"
import { showStringByLength } from "@/utils/index"
import { Space, Typography, Tooltip, Table } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'

export const StatusColorConfig: { [key: number]: string } = {
    21: '#F3B617', // 待提交
    90: '#45AF2E', // 已完结
    23: '#F03C3C', // 已驳回
    165: '#503FA6', // 答复中
    130: '#503FA6' // 已接单
}
const columnConfig: { [key: string]: ColumnsType<any> } = {
    'device': [{
        title: '引用咨询单',
        dataIndex: 'consultCode',
        render: _ => _ || '--'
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
    }, {
        title: '数量',
        dataIndex: 'qty',
    }],
    'uncoded': [{
        title: '物料名称',
        dataIndex: 'materialName',
        render: _ => {
            return showStringByLength(_, 15)
        }
    }, {
        title: '标书品牌指定范围',
        dataIndex: 'bidDocumentBrandScope',
        render: _ => {
            return showStringByLength(_, 15)
        }
    }, {
        title: '型号',
        dataIndex: 'model',
        render: _ => {
            return showStringByLength(_, 15)
        }
    }, {
        title: '产地',
        dataIndex: 'origin',
        render: _ => {
            return showStringByLength(_, 15)
        }
    }, {
        title: '单位',
        dataIndex: 'unit',
        render: _ => {
            return showStringByLength(_, 5)
        }
    }, {
        title: '数量',
        dataIndex: 'qty',
    }, {
        title: '产品参数、质保、配件要求',
        dataIndex: 'productParamsWarrantyAccessoryRequirements',
        render: _ => {
            return showStringByLength(_, 25)
        }
    }, {
        title: '标书或答疑中对产品检测报告及厂家资质要求',
        dataIndex: 'productTestingReportManufacturerQualification',
        render: _ => {
            return showStringByLength(_, 25)
        }
    }, {
        title: '同类项目使用的品牌及厂商及型号',
        dataIndex: 'similarProjectUseBrandManufacturerModel',
        render: _ => {
            return showStringByLength(_, 15)
        }
    }, {
        title: '是否有货期要求及货期多久',
        dataIndex: 'deliveryRequirementsAndDeliveryCycle',
        render: _ => {
            return showStringByLength(_, 15)
        }
    }, {
        title: '配送地址',
        dataIndex: 'deliveryAddress',
        render: _ => {
            return showStringByLength(_, 15)
        }
    }, {
        title: '备注',
        dataIndex: 'materialRemark',
        render: _ => {
            return showStringByLength(_, 25)
        }
    }]
}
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
                    width: 200,
                    render: (_: string) => _ || '--'
                },
                {
                    title: '状态',
                    dataIndex: 'status',
                    width: 180,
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
        ...columnConfig[tabName] ?? []
        // {
        // 	title: '询价结果单价（元）',
        // 	dataIndex: 'inquiryResultsPrice',
        // 	render: _ => _ || '--'
        // }
    ]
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
            title: '商品型号',
            max: 100,
            placeholder: '请输入商品型号'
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

export const ConsultInfo = [
	{
		label: '关联项目',
        key: 'projectInfo',
        render: (_: any)=> _.opptyInfoName
	},
	{
		label: '项目编号',
        key: 'projectInfo',
        render: (_: any)=> _.opptyInfoCode
	},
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
		key: 'inquiryType'
	},
	{
		label: '附件',
        key: 'attachmentFile',
        render: (_: any) => {
            return <Template open={!!_} fillers={'--'}>
					<FileShow
						showNum={1}
						file={JSON.parse(_)?.map((obj: { fileName: string; fileUrl: string }, index: number) => ({
							name: obj.fileName,
							src: obj.fileUrl,
							key: index
						}))}
					/>
				</Template>
        }
    },
    {
		label: '',
		key: 'inquiryCycle1',
	},
]