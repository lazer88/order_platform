import type { ColumnsType } from '@shared/deps/antd'
import { IConsultTableItem, PriceItemPageResultDTO, PriceWbmItemPageResultDTO } from '@/interface/price-consult'
import { Space, Tooltip, Typography } from '@shared/deps/antd'
import AuthWrapper from '@/components/auth-wrapper'
import { StatusColorConfig } from './common/create/config'
import { getDictDetails, showStringByLength } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { Schema } from '@shared/deps/form-render'
import { STRUCTURE } from '@/utils/dict.handler'
const dict = await getDictDetails('consult_order_price_status,consult_price_material_type,consult_commercial_tool_type', true, STRUCTURE.OBJECT_MAP)
const showFirstComm = (
        _: PriceItemPageResultDTO[] | PriceWbmItemPageResultDTO[],
        record: IConsultTableItem,
        name: keyof PriceItemPageResultDTO | keyof PriceWbmItemPageResultDTO,
        dict?: { [key: string | number]: string }
    ) => {
        const itemList = _
        if (!itemList || itemList?.length === 0) return '--'
        const dictStr = (str: string | number) => (!!dict ? dict[str] : str || '--')
        const getValue = (item: PriceItemPageResultDTO | PriceWbmItemPageResultDTO) => {
            return item[name as keyof typeof item]?.toString();
    };      
        if ((record.status === 21 && itemList.length > 1) || ((getValue(itemList[0])as string)?.length > 20)) {
            return (
                <Tooltip
                    placement="topLeft"
                    title={itemList.map(i => dictStr(getValue(i))).join(',')}
                    color="#fff"
                    styles={{
                                body: { color: '#333' }
                            }}
                >
                    {(dictStr(getValue(itemList[0])) as string)?.slice(0, 20)}...
                </Tooltip>
            )
        } else {
            return dictStr(getValue(itemList[0]))
        }
}
    
const chooseSchema: Record<string, Schema> = {
        statusList: {
            type: 'array',
            title: '状态',
            placeholder: '请选择状态',
            widget: 'select',
            props: {
                mode: 'multiple',
                options: dict['consult_order_price_status']
            }
        },
        codeLike: {
            title: '申请单号',
            type: 'string',
            max: 100,
            placeholder: '请输入申请单号'
        },
        codeItemLike: {
            title: '询价单号',
            type: 'string',
            max: 100,
            placeholder: '请输入询价单号'
        },
        opptyProjectCodeLike: {
            title: '项目编号',
            type: 'string',
            max: 100,
            placeholder: '请输入项目编号'
        },
        opptyProjectNameLike: {
            title: '项目名称',
            type: 'string',
            max: 100,
            placeholder: '请输入项目名称'
        },
        rootOrgNameLike: {
            title: '咨询单位',
            type: 'string',
            max: 100,
            placeholder: '请输入咨询单位'
        },
        applicationTime: {
            title: '申请时间',
            type: 'array',
            widget: 'dateRange'
        },
        createdNameLike: {
            title: '所属人',
            type: 'string',
            max: 100,
            placeholder: '请输入所属人'
        }
    }

const columnsList: (actionListConf: any, navigateToView: any, tabType: string) => ColumnsType<IConsultTableItem> = (actionListConf, navigateToView, tabType) => ([
    {
        title: '序号',
        width: 80,
        dataIndex: 'id',
        fixed: true,
        render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
    },
    {
        title: '操作',
        width: tabType !== 'uncoded' ?260:350,
        fixed: true,
        render: (_, record) => (
            <Space>
                {record.statusActionList?.map(o => {
                    const item: any = Object.values(actionListConf).find((i: any) => i.title == o)
                    return (
                        <AuthWrapper permissionId={`/consult/consult-price/${tabType}/${item?.permission}`}>
                            <Typography.Link
                                {...(item?.title === '删除' ? { type: 'danger' } : {})}
                                onClick={() => item?.func(record.id, record)}
                            >
                                {item?.title}
                            </Typography.Link>
                        </AuthWrapper>
                    )
                })}
            </Space>
        )
    },
    {
        width: 160,
        title: '状态',
        dataIndex: 'status',
        render: (_: number, record) => {
            return (
                <>
                    <span style={{ color: StatusColorConfig[_], fontWeight: 600 }}>
                        {dict['consult_order_price_status'][_]}
                    </span>
                    {(_ == 165 || _ == 130) && (
                        <div style={{ fontSize: '12px', color: 'rgb(102, 102, 102)' }}>
                            ({record?.processInstanceName || '-'})
                        </div>
                    )}
                </>
            )
        }
    },
    {
        width: 180,
        title: '申请单号',
        dataIndex: 'code',
        render: (_, record) => {
            return _ ? (
                <Typography.Link onClick={() => navigateToView(tabType, record, 'consult')}>{_}</Typography.Link>
            ) : (
                '--'
            )
        }
    },
    {
        width: 220,
        title: '询价单号',
        dataIndex: 'itemCode',
        render: (_, record) => {
            return _ && _[0] ? (
                <Typography.Link onClick={() => navigateToView(tabType, record, 'inquiry')}>{_?.[0]}</Typography.Link>
            ) : (
                '--'
            )
        }
    },
    {
        width: 320,
        title: '关联项目',
        dataIndex: 'projectName',
        render: (_, record) => {
            const str = showStringByLength(_, 12, '--')
            return record.projectCode ? (
                <>
                    ({record.projectCode}){str}
                </>
            ) : (
                '--'
            )
        }
    },
    ...tabType !== 'device' ?[{
        title: '引用咨询单',
        width: 280,
        dataIndex: tabType == 'uncoded' ?'priceWbmItemPageResultDTOList':'priceItemPageResultDTOList',
        render: (_, record) => showFirstComm(_,record, 'consultItemCode')
    }]as ColumnsType<IConsultTableItem>: [],
    ...tabType !== 'uncoded' ? [{
        width: 280,
        title: tabType == 'coded'?'物料名称':'商品型号',
        dataIndex: 'priceItemPageResultDTOList',
        render: (_, record) => showFirstComm(_,record, 'model')
    },
    {
        width: 200,
        title: '商品编码',
        dataIndex: 'priceItemPageResultDTOList',
        render: (_, record) => showFirstComm(_,record, 'commodityCode')
    },
    {
        width: 200,
        title: '生产用编码',
        dataIndex: 'priceItemPageResultDTOList',
        render: (_, record) => showFirstComm(_,record, 'commodityProductionCode')
    }]as ColumnsType<IConsultTableItem> : [],
    ...tabType == 'device' ? [{
        width: 120,
        title: '是否定制',
        dataIndex: 'priceItemPageResultDTOList',
        render: (_, record) => showFirstComm(_,record, 'isCustomize', { 1: '定制', 0: '非定制' })
    }] as ColumnsType<IConsultTableItem> : [],
    
    ...tabType == 'uncoded' ?[{
        width: 200,
        title: '物料名称',
        dataIndex: 'priceWbmItemPageResultDTOList',
        render: (_, record) => showFirstComm(_,record, 'materialName')
    },{
        width: 400,
        title: '产品参数、质保、配件要求',
        dataIndex: 'priceWbmItemPageResultDTOList',
        render: (_, record) => showFirstComm(_,record, 'productParamsWarrantyAccessoryRequirements')
        }] as ColumnsType<IConsultTableItem> : [],
    ...tabType !== 'device' ?[{
        title: '物料类型',
        width: 180,
        dataIndex: tabType == 'uncoded' ?'priceWbmItemPageResultDTOList':'priceItemPageResultDTOList',
        render: (_, record) => showFirstComm(_,record, 'materialType', dict['consult_price_material_type'])
    },
    {
        title: '单位',
        width: 120,
        dataIndex: tabType == 'uncoded' ?'priceWbmItemPageResultDTOList':'priceItemPageResultDTOList',
        render: (_, record) => showFirstComm(_,record, 'unit')
    }] as ColumnsType<IConsultTableItem> : [],
    {
        width: 120,
        title: '数量',
        dataIndex: tabType == 'uncoded' ?'priceWbmItemPageResultDTOList':'priceItemPageResultDTOList',
        render: (_, record) => showFirstComm(_,record, 'qty')
    },
        {
            width: 130,
            title: '咨询单位',
            dataIndex: 'rootOrgName',
            render: (_: string) => showStringByLength(_, 12)
        },
        {
            width: 180,
            title: '申请时间',
            dataIndex: 'applicationTime',
            render: _ => (_ ? dayjs(_).format('YYYY-MM-DD HH:mm:ss') : '--')
        },
        {
            width: 120,
            title: '所属人',
            dataIndex: 'createdByName',
            render: (_: string) => showStringByLength(_, 12)
        },
        {
            width: 160,
            title: '所属组织',
            dataIndex: 'orgTreePathName',
            render: (_: string) => showStringByLength(_, 12)
        },
        {
            width: 180,
            title: '创建时间',
            dataIndex: 'createdTime',
            render: _ => (_ ? dayjs(_).format('YYYY-MM-DD HH:mm:ss') : '--')
        },
        {
            width: 180,
            title: '受理方',
            dataIndex: 'acquirerName',
            render: (_: string) => showStringByLength(_, 12)
        }
    ])
export const codeChooseReferSchema: (type: string) => Schema = (type) => ({
	consultTypeList: {
		type: 'string',
		title: '咨询类型',
		widget: 'select',
		placeholder: '请选择咨询类型',
        props: {
            options: dict.map['consult_commercial_tool_type']?.options,
            mode: 'multiple',
			allowClear: true
		}
	},
	itemCodeLike: {
		type: 'string',
		title: '咨询子单号',
		max: 100,
		widget: 'input',
		placeholder: '请输入咨询子单号',
		props: {
			allowClear: true
		}
    },
    materialNameLike: {
		type: 'string',
		title: '物料名称',
		max: 100,
		widget: 'input',
		placeholder: '请输入物料名称',
		props: {
			allowClear: true
		}
    },
    ...type == 'coded' ? {
        commodityCodeLike: {
            type: 'string',
            title: '商品编码',
            max: 100,
            widget: 'input',
            placeholder: '请输入商品编码',
            props: {
                allowClear: true
            }
        },
        modelLike: {
            type: 'string',
            title: '商品型号',
            max: 100,
            widget: 'input',
            placeholder: '请输入商品型号',
            props: {
                allowClear: true
            }
        }
    }: {}
})

export const codeChooseReferColumns = (type: string) => [{
    title: '序号',
    dataIndex: 'id',
    width: '60px',
    fixed: true,
    render: (text: string, _: any, index: number) => <>{index + 1}</>
},
{
    title: '咨询子单号',
    dataIndex: 'itemCode',
    render: (v: string) => v || '--'
}, {
    title: '状态',
    dataIndex: 'status',
    render: (_: number) => {
        return <span style={{ color: StatusColorConfig[_], fontWeight: 600 }}>{dict['consult_order_price_status']?.[_]}</span>
    }
}, {
    title: '咨询类型',
    dataIndex: 'consultType',
    render: (_: number) => {
        console.log(dict)
        return dict['consult_commercial_tool_type']?.[_]
    }
}, {
    title: '类目',
    dataIndex: 'categoryPathName'
}, {
    title: '物料名称',
    dataIndex: 'materialName',
    render: (_: string) => _ || '--'
},
...type == 'coded' ? [{
    title: '商品编码',
    dataIndex: 'commodityCode'
}, {
    title: '商品型号',
    dataIndex: 'model'
        }] : [],
    {
    title: '数量',
    dataIndex: 'qty'
}, {
    title: '单位',
    dataIndex: 'unit'
}]
export {dict, columnsList, chooseSchema}