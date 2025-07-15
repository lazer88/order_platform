import FileShow from "@/components/file-show"
import Template from "@/components/template"
import { uncodedMaterialColumn } from '@shared/src/views/consult-price/config'
import { Space, Typography, Tooltip, Table } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import OverLine from "@/components/overLine"
import { downLoadFileFromID } from "@/utils"
import { downLoadfile } from "@/api/consult/price/uncoded"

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
    'uncoded':  uncodedMaterialColumn.map(item => ({
        title: item.title,
        dataIndex: item.dataIndex,
        width: item.line == 2?290:item.line == 3? 480: 200,
        render: (_, record) => {
            return _ ? item.line ?
                <OverLine overLine={item.line}>{_}</OverLine> : _
                : '--'
        }
    }))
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
const handleDownloadFile = ((fileId: number, data: any) => {
    downLoadFileFromID(fileId, data.attachmentFileName, downLoadfile)
})
export const ConsultInfo = [
	{
		label: '关联项目',
        key: 'projectInfo',
        render: (_: any)=> _.opptyInfoName
	},
	{
		label: '项目编号',
        key: 'projectInfo',
        render: (_: any)=> _.projectCode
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
                        onClick={(e) => handleDownloadFile(e.id, data)}
                        showNum={1}
                        file={_?.map((o:any) => ({name: o.fileName,id: o.id}))}
                        width={'360px'}
                    ></FileShow>
				</Template>
        }
    },
    {
		label: '',
		key: 'inquiryCycle1',
        render: (_: any) => { }
	},
]