import { Form, Input, Select, Typography, Table, Cascader, InputNumber, Space, Tooltip, DatePicker } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { FormInstance, Schema } from '@/components/form-render'
import dayjs from '@shared/deps/dayjs'
import { DictHandler, showStringByLength } from '@/utils'
import AuthWrapper from '@/components/auth-wrapper'
import { IConsultTableItem, PriceItemPageResultDTO, PriceWbmItemPageResultDTO } from '@/interface/price-consult'
const dict = await DictHandler('consult_order_price_status,consult_price_apply_pricing_status')

export const listStatusColor = (status: number) => {
	console.log(status)
	const obj: { [key: number]: string } = {
		21: '#F3B617', // 待提交
		90: '#45AF2E', // 已完结
		23: '#F03C3C', // 已驳回
		165: '#503FA6', // 答复中
		130: '#503FA6' // 已接单
	}
	return obj[status]
}

export const viewConsultColumn = (params: any): ColumnsType<any> => {
	const { dict, type, setTabs, expandedRowKeys } = params
	return [
		{
			title: '序号',
			width: 70,
			render: (_, record, index) => index + 1
		},
		{
			width: 220,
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
						{record?.isCustomize === 1 && (
								<Typography.Link onClick={e => _setExpandedRowKeys()}>
									{expandedRowKeys.filter((n: number) => n === record.id).length
										? '收起'
										: '加减物料'}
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
		},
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
								<div style={{ textAlign: 'center' }}>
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
		}
		// {
		// 	title: '询价结果单价（元）',
		// 	dataIndex: 'inquiryResultsPrice',
		// 	render: _ => _ || '--'
		// }
	]
}

export const referConsultColumn = ({ dict }: { dict: any }): ColumnsType<any> => {
	return [
		{
			title: '序号',
			render: (_, record, index) => index + 1
		},
		{
			width: 80,
			title: '咨询单号',
			dataIndex: 'code'
		},
		{
			title: '状态',
			dataIndex: 'status',
			render: _ => dict['consult_order_delivery_status'][_]
		},
		{
			title: '产品类型',
			dataIndex: 'productType',
			render: _ => dict['consult_product_type'][_]
		},
		{
			title: '类目',
			dataIndex: 'categoryPathName'
		},
		{
			title: '申请型号',
			dataIndex: 'applicationModel'
		},
		{
			title: '参考机型型号',
			dataIndex: 'referenceModel'
		},
		{
			title: '参考机型编码',
			dataIndex: 'referenceModelMaterialCode',
			render: _ => _?.split('/')[0]
		},
		{
			title: '参考机型生产用编码',
			dataIndex: 'referenceModelMaterialCode',
			render: _ => _?.split('/')[1] || '--'
		}
	]
}

export const chooseConsultList: Schema = {
	type1: {
		title: '咨询单',
		type: 'string',
		widget: 'select',
		default: '1',
		props: {
			options: [
				{
					label: '货期咨询',
					value: '1'
				},
				{
					label: '技术咨询',
					value: '2'
				}
			]
		}
	},
	codeLike: {
		type: 'string',
		title: '咨询单号',
		max: 255,
		placeholder: '请输入咨询单号',
		props: {
			allowClear: true
		}
	},
	applicationModelLike: {
		type: 'string',
		title: '申请型号',
		max: 18,
		placeholder: '请输入申请型号',
		props: {
			allowClear: true
		}
	},
	referenceModelLike: {
		type: 'string',
		title: '参考机型型号',
		max: 18,
		placeholder: '请输入参考机型型号',
		props: {
			allowClear: true
		}
	}
}

export const chooseOpptyList: Schema = {
	projectNameLike: {
		type: 'string',
		title: '项目名称',
		max: 100
	},
	projectCodeLike: {
		type: 'string',
		title: '项目编号',
		max: 100
	}
}

export const StatusColorConfig: { [key: number]: string } = {
	21: '#F3B617', // 待提交
	90: '#45AF2E', // 已完结
	23: '#F03C3C', // 已驳回
	165: '#503FA6', // 答复中
	130: '#503FA6' // 已接单
}

const showFirstComm = (
        _: PriceItemPageResultDTO[] | PriceWbmItemPageResultDTO[],
        record: IConsultTableItem,
        name: keyof (PriceItemPageResultDTO & PriceWbmItemPageResultDTO),
        dict?: { [key: string | number]: string }
    ) => {
        const itemList = _
        if (!itemList || itemList?.length === 0) return '--'
        const dictStr = (str: string | number) => (!!dict ? dict[str] : str || '--')
        const getValue = (item: PriceItemPageResultDTO | PriceWbmItemPageResultDTO) => {
            return item[name as keyof typeof item].toString();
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
    
const consultPriceTabs = [
	{
		label: '设备/加减询价',
		key: 'device'
	},
	{
		label: '有编码物料询价',
		key: 'coded'
	},
	{
		label: '无编码物料询价',
		key: 'uncoded'
	}
]
const getExportName = (key: string)=> {
    const tab = consultPriceTabs?.find(tab => tab.key === key)
    return tab ? tab.label : ''
}

const chooseSchema: (key: string)=> Record<string, Schema> = (key)=> ({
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
        },
        applyPricingStatus: {
            title: '核价申请',
            hidden: key == 'uncoded',
            type: 'number',
            placeholder: '请选择核价申请',
            widget: 'select',
            props: {
                allowClear: true,
                options: dict['consult_price_apply_pricing_status']
            }
        },
        updateTime: {
            title: '更新时间',
            type: 'array',
            widget: 'dateRange'
        }
    })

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
            width: 200,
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
                            {dict['consult_order_price_status']?.find((i: any) => i.value == _)?.label}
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
            title: '更新时间',
            width: 200,
            dataIndex: 'updateTime',
            render: _ => (_ ? dayjs(_).format('YYYY-MM-DD HH:mm:ss') : '--')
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
        ...tabType !== 'uncoded' ?[{
            title: '核价申请',
            width: 140,
            dataIndex: 'priceItemPageResultDTOList',
            render: (_: any) => dict['consult_price_apply_pricing_status']?.find(o=>o.value == _[0].applyPricingStatus)?.label
        }]:[],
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
        ...tabType !== 'uncoded' ? [{
            width: 280,
            title: '商品型号',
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
        }] as ColumnsType<IConsultTableItem>: [],
        {
            width: 80,
            title: '数量',
            dataIndex: 'priceWbmItemPageResultDTOList',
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

export {dict, columnsList, consultPriceTabs, getExportName, chooseSchema}