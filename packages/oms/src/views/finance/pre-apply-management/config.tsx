import { Schema, SchemaBase } from '@/components/form-render'
import { formInputList } from '@shared/src/views/pre-apply/config'
import { DictHandler, showStringByLength } from '@/utils/common'
import { changeApplyListItem } from './interface'
import { ColumnsType, Tag, Tooltip, Typography } from '@shared/deps/antd'
import { isNumber } from '@shared/deps/lodash'
import { lodashToFixed } from '../price-apply/components/const'
import { RowListType } from '../price-apply/components/change-apply-record/interface'
import { getAuthorizationCategoryTree } from '@/api/commodity-management'
import * as applyApi from '@/api/finance/forecast/pre-apply'

export const dict = await DictHandler('finance_forecast_quotation_scene_type,finance_forecast_quotation_extension_application_status,finance_forecast_quotation_extension_application_extension_mode,finance_forecast_quotation_scene_type', {valueToNumber: true})
const changeTypeColor: Record<number, string> = {
    1: 'processing',
    2: 'orange',
    3: 'error'
}

enum EXPORT_TYPE {
    APPROVAL = 1,
    PART = 2,
    ALL = 3
}

const itemsList = [
	{
		label: '预报申请',
		key: 'pre-apply'
	},
	{
		label: '延期申请',
		key: 'delay-apply'
	},
	{
		label: '变更申请',
		key: 'change-apply'
	}
]
// 导出类型 1-待我审批 2-已选择 3-全部
const getExportName = (key: string, type: number) => {
	const text = itemsList?.find(item => item.key == key)?.label
    const exportTxt = key == 'delay-apply' ? '导出' : '财务导出'
	const typeTxt = EXPORT_TYPE_MAP[type as 1 | 2 | 3]

	return `${text}-${exportTxt}-${typeTxt}`
}

const EXPORT_TYPE_MAP = {
    [EXPORT_TYPE.APPROVAL]: '待我审批',
    [EXPORT_TYPE.PART]: '已选择',
    [EXPORT_TYPE.ALL]: '全部',
}

const getChooseCommodity = (type: 'enableCommodityPage' | 'disableCommodityPage' | '') => {
	const obj = {
		enableCommodityPage: {
			title: '启用',
			getCommodityList: applyApi.pageForBatchEnable,
			handleList: applyApi.handleBatchEnable,
			getFailRecord: applyApi.getPageBatchEnableDownloadFailRecord
		},
		disableCommodityPage: {
			title: '禁用',
			getCommodityList: applyApi.pageForBatchDisable,
			handleList: applyApi.handleBatchDisable,
			getFailRecord: applyApi.getPageBatchDisableDownloadFailRecord
		}
	} as const
	if (type === '') return undefined

	return obj[type]
}

const schemaConfig: any = {
	'pre-apply': {
		...formInputList(false)
	},
	'delay-apply': {
		statusList: {
			title: '状态',
			placeholder: '请选择状态',
			widget: 'select',
			props: {
				mode: 'multiple',
				allowClear: true,
				options: dict.finance_forecast_quotation_extension_application_status
			}
		},
		delayApplyTime: {
			type: 'array',
			title: '申请时间',
			widget: 'dateRange',
			props: {
				allowClear: true
			}
		},
		codeAllLike: {
			type: 'string',
			title: '预报单号',
			placeholder: '请输入预报单号',
			widget: 'input',
			props: {
				maxLength: 100
			}
		},
		priceCodeAllLike: {
			type: 'string',
			title: '价格编号',
			placeholder: '请输入价格编号',
			widget: 'input',
			props: {
				maxLength: 100
			}
		},
		sceneTypeList: {
			title: '场景类型',
			placeholder: '请选择场景类型',
			widget: 'select',
			type: 'number',
			props: {
				mode: 'multiple',
				allowClear: true,
				options: dict.finance_forecast_quotation_scene_type
			}
		},
		extensionApplicantNameAllLike: {
			type: 'string',
			title: '申请人',
			placeholder: '请输入申请人',
			widget: 'input',
			props: {
				maxLength: 100
			}
		},
		applicantNameAllLike: {
			type: 'string',
			title: '申请方',
			placeholder: '请输入申请方',
			widget: 'input',
			props: {
				maxLength: 100
			}
		},
		delayTime: {
			type: 'array',
			title: '延期前有效期',
			widget: 'dateRange',
			props: {
				allowClear: true
			}
		}
	},
	'change-apply': formInputList(true)
}

const changeApplyTableColumns: (dict: any, navigateToView: any) => ColumnsType< RowListType> = (dict, navigateToView) => {
        const getColor = (status: number) => status === 1 ? '#f59a24' : ''

    const getColSpan = (record: any, value: number | string, text?: string | number) => {
        if (!record.showCheckbox && record.indexToRender === '合计') {
            // 合计行根据text判断是否显示
            return text ?? ''
        } else if (record.changeType === 1) {
            return <span style={{ color: '#f59a24' }}>
                {value}
            </span>
        } else {
            return value
        }
    }
    return [
        {
            title: '序号',
            width: 70,
            render: (text: string, record: RowListType, index: number) => {
                return index + 1
            }
        },
        {
            title: '变更类型',
            width: 120,
            dataIndex: 'changeType',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''
                const typeConfig: Record<number, string> = {
                    1:'新增',
                    2: '更改',
                    3: '删除',
                    
                }
                return text && text !== 4 ? <Tag
                    color={changeTypeColor[text] ?? ''}
                >
                    {typeConfig?.[text] ?? '--'}
                </Tag> : '--'
            }
        },
        {
            title: '关联咨询单',
            dataIndex: 'consultItemCode',
            render: (_) => _||'--'
        },
        {
            title: '商品型号',
            width: 170,
            dataIndex: 'commodityModel',
            render: (text: string, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''
                return getColSpan(record, text ?? '--')
            }
        },
        {
            title: '商品编码',
            width: 170,
            dataIndex: 'commodityCode',
            render: (text: string, record: any) => getColSpan(record, text ?? '--')
        },
        {
            title: '规格',
            width: 220,
            render: (text: string, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''

                const tit = record.commoditySpecifications?.map((i: { propertyName: string, value: string }, index: number) => {
                    return record.commoditySpecifications?.[index + 1] ? `${i.propertyName}：${i.value}；` : `${i.propertyName}：${i.value}`
                })
                return record.commoditySpecifications?.length > 0 ?
                    <Tooltip
                        styles={{ body: { color: '#333' }, root: { minWidth: '300px', maxWidth: '450px' } }}
                        placement="topLeft"
                        title={<div style={{ padding: '12px' }}>
                            <div>{record.displayName}</div>
                            <div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}>
                            </div>
                            <div>{tit}</div>
                        </div>}
                        color="#fff"
                    >
                        {showStringByLength(record.displayName, 12, getColor(record.changeType))}
                    </Tooltip> :
                    getColSpan(record, '--')
            }
        },
        {
            title: '生产用编码',
            width: 170,
            dataIndex: 'productionCode',
            render: (text: string, record: any) => {
                return getColSpan(record, text ?? '--')
            }
        },
        {
            title: '单位',
            width: 70,
            dataIndex: 'unit',
            render: (text: string, record: any) => getColSpan(record, text ?? '--')
        },
        {
            title: '是否标品',
            width: 100,
            dataIndex: 'attribute',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''

                const color = getColor(record.changeType)
                return <span style={color ? { color: color } : { color: text == 1 ? '#5790FF' : '#f59a24', fontWeight: 'bold' }}>
                    {dict?.commodity_attribute?.[`${text}`] ?? '--'}
                </span>

            }
        },
        {
            title: '是否定制',
            width: 100,
            dataIndex: 'isCustomization',
            render: (text: boolean, record: any) => {
                const val = text ? '定制' : '非定制'
                return getColSpan(record, val)
            }
        },
        {
            title: '询价单号',
            width: 200,
            dataIndex: 'consultCode',
            render: (text: boolean, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''

                return <div>
                    {record.consultCode && record.consultId
                        ? <Typography.Link onClick={async () => {
                            const params = {
                                id: record.consultId,
                                status: 90,
                                type: 'inquiry',
                                tabName: 'device',
                                sysCRM: true
                            }
                            if (record.commodityClassification === 2) { // 货期咨询id
                                navigateToView?.('/admin/consult/consult-order', params)
                            } else { // 价格咨询id
                                navigateToView?.('/admin/consult/consult-price/device/view', params)
                            }
                        }}>{record.consultCode ?? 'consultCode'}
                        </Typography.Link> :
                        <span style={record.changeType === 1 ? { color: '#f59a24' } : {}}>
                            --
                        </span>
                    }
                </div>
            }
        },
        {
            title: '原批复数量',
            width: 120,
            dataIndex: 'originApprovedQuantity',
            align: 'right',
            render: (text: string, record: any) => {
                // 变更类型=新增'
                const val = record.changeType === 1 ? '--' : isNumber(text) ? text : '--'
                return getColSpan(record, val, text)
            }
        },
        {
            title: '已使用数量',
            width: 120,
            align: 'right',
            dataIndex: 'alreadyOrderQuantity',
            render: (text: string, record: any) => {
                // 变更类型=新增'
                const val = record.changeType === 1 ? '--' : isNumber(text) ? text : '--'
                return getColSpan(record, val, isNumber(text) ? text : text ?? '--')
            }
        },
        {
            title: '原批复单价(元)',
            width: 150,
            align: 'right',
            dataIndex: 'originApprovedUnitPrice',
            render: (text: number, record: any) => {
                // 变更类型=新增'
                const val = record.changeType === 1 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return getColSpan(record, val)
            }
        },
        {
            title: '原批复总额(元)',
            width: 150,
            align: 'right',
            dataIndex: 'totalOriginApprovedUnitPrice',
            render: (text: number, record: any) => {
                // 变更类型=新增'
                const show = record.changeType === 1 ? false : true
                const val = show && record.originApprovedUnitPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originApprovedUnitPrice) * Number(record.originApprovedQuantity))}` : '--'
                return getColSpan(record, val, text)

            }
        },
        {
            title: '原批复提货方单价(元)',
            width: 170,
            align: 'right',
            dataIndex: 'originApprovedConsignorUnitPrice',
            render: (text: number, record: any) => {
                // 变更类型=新增'
                const val = record.changeType === 1 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return getColSpan(record, val)
            }
        },
        {
            title: '原批复提货方总额(元)',
            width: 170,
            align: 'right',
            dataIndex: 'totalOriginApprovedConsignorUnitPrice',
            render: (text: string, record: any) => {
                // 变更类型=新增'
                const show = record.changeType === 1 ? false : true
                const val = show && record.originApprovedConsignorUnitPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originApprovedConsignorUnitPrice) * Number(record.originApprovedQuantity))}` : '--'
                return getColSpan(record, val, text)
            }
        },
        {
            title: '原执行方单价(元)',
            width: 150,
            align: 'right',
            dataIndex: 'originExecutorUnitPrice',
            render: (text: number, record: any) => {
                // 变更类型=新增'
                const val = record.changeType === 1 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return getColSpan(record, val)
            }

        },
        {
            title: '原执行方总额(元)',
            width: 150,
            align: 'right',
            dataIndex: 'totalOriginExecutorUnitPrice',
            render: (text: string, record: any) => {
                // 变更类型=新增'
                const show = record.changeType === 1 ? false : true
                const val = show && record.originExecutorUnitPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originExecutorUnitPrice) * Number(record.originApprovedQuantity))}` : '--'
                return getColSpan(record, val, text)
            }
        },
        {
            title: '变更数量',
            width: 120,
            align: 'right',
            dataIndex: 'applicationQuantity',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return text

                // 变更状态=更改 || 变更数量 != 批复数量 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && record.applicationQuantity !== record.originApprovedQuantity) ? '#f59a24' : ''
                // 变更类型=删除 => '--'
                const val = record.changeType === 3 ? '--' : isNumber(text) ? text : '--'
                return <span style={{ color: color }}>
                    {val}
                </span>
            }
        },
        {
            title: '变更单价(元)',
            width: 120,
            align: 'right',
            dataIndex: 'applicationUnitPrice',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''
                // 变更状态=更改 || 变更数量 != 批复数量 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && record.applicationUnitPrice !== record.originApprovedUnitPrice) ? '#f59a24' : ''
                // 变更类型=删除 => '--'
                const val = record.changeType === 3 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return <span style={{ color: color }}>
                    {val}
                </span>
            }
        },
        {
            title: '变更总额(元)',
            width: 120,
            align: 'right',
            dataIndex: 'totalPrice',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return text
                const originval = record.originApprovedUnitPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originApprovedUnitPrice) * Number(record.originApprovedQuantity))}` : '--'
                const val = record.applicationUnitPrice && record.applicationQuantity ? `${lodashToFixed(Number(record.applicationUnitPrice) * Number(record.applicationQuantity))}` : '--'
                // 变更状态=新增 || 变更状态=更改 && 变更总额 != 批复总额 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && originval !== val) ? '#f59a24' : ''
                return <span style={{ color: color }}>
                    {record.changeType === 3 ? '--' : val}
                </span>
            }
        },
        {
            title: '变更提货方单价(元)',
            width: 170,
            align: 'right',
            dataIndex: 'consignorUnitPrice',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''
                // 变更状态=更改 || 变更数量 != 批复数量 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && record.consignorUnitPrice !== record.originApprovedConsignorUnitPrice) ? '#f59a24' : ''
                // 变更类型=删除 => '--'
                const val = record.changeType === 3 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return <span style={{ color: color }}>
                    {val}
                </span>
            }
        },
        {
            title: '变更提货方总额(元)',
            width: 170,
            align: 'right',
            dataIndex: 'totalConsignorUnitPrice',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return text
                const originval = record.originApprovedConsignorUnitPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originApprovedConsignorUnitPrice) * Number(record.originApprovedQuantity))}` : '--'
                // 变更状态=新增 || 变更状态=更改 && 变更提货方总额 != 批复提货方总额总额 => 高亮
                const val = record.consignorUnitPrice && record.applicationQuantity ? `${lodashToFixed(Number(record.consignorUnitPrice) * Number(record.applicationQuantity))}` : '--'
                const color = record.changeType === 1 || (record.changeType === 2 && originval !== val) ? '#f59a24' : ''
                return <span style={{ color: color }}>
                    {record.changeType === 3 ? '--' : val}
                </span>
            }
        },
        {
            title: '变更执行方单价(元)',
            width: 170,
            align: 'right',
            dataIndex: 'executorUnitPrice',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''
                // 变更状态=更改 || 变更执行方单价 != 原执行方单价 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && record.executorUnitPrice !== record.originExecutorUnitPrice) ? '#f59a24' : ''
                // 变更类型=删除 => '--'
                const val = record.changeType === 3 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return <span style={{ color: color }}>
                    {val}
                </span>
            }
        },
        {
            title: '变更执行方总额(元)',
            width: 170,
            align: 'right',
            dataIndex: 'totalExecutorUnitPrice',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return text
                const originval = record.originExecutorUnitPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originExecutorUnitPrice) * Number(record.originApprovedQuantity))}` : '--'
                const val = record.executorUnitPrice && record.applicationQuantity ? `${lodashToFixed(Number(record.executorUnitPrice) * Number(record.applicationQuantity))}` : '--'
                // 变更状态=新增 || 变更状态=更改 && 变更执行方总额 != 原变更执行方总额 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && originval !== val) ? '#f59a24' : ''
                return <span style={{ color: color }}>
                    {record.changeType === 3 ? '--' : val}
                </span>
            }
        },
        {
            title: '批复数量',
            width: 120,
            align: 'right',
            dataIndex: 'approvedQuantity',
            render: (text: string, record: any) => {
                const val = record.changeType === 3 ? '--' : isNumber(text) ? text : '--'
                return getColSpan(record, val, text)
            }
        },
        {
            title: '批复单价(元)',
            width: 120,
            align: 'right',
            dataIndex: 'approvedUnitPrice',
            render: (text: string, record: any) => {
                const val = record.changeType === 3 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return getColSpan(record, val)
            }
        },
        {
            title: '批复总额(元)',
            width: 120,
            align: 'right',
            dataIndex: 'totalApprovedUnitPrice',
            render: (text: string, record: any) => {
                const price = record.approvedQuantity && record.approvedUnitPrice ? lodashToFixed(Number(record.approvedQuantity) * Number(record.approvedUnitPrice)) : '--'
                const applicationQuantity = record.changeType === 3 ? '--' : price
                return getColSpan(record, applicationQuantity, text)
            }
        },
        {
            title: '批复提货方单价(元)',
            width: 170,
            align: 'right',
            dataIndex: 'approvedConsignorUnitPrice',
            render: (text: string, record: any) => {
                const val = record.changeType === 3 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return getColSpan(record, val)
            }
        },
        {
            title: '批复提货方总额(元)',
            width: 170,
            align: 'right',
            dataIndex: 'totalApprovedConsignorUnitPrice',
            render: (text: string, record: any) => {
                const price = record.approvedQuantity && record.approvedConsignorUnitPrice ? lodashToFixed(Number(record.approvedQuantity) * Number(record.approvedConsignorUnitPrice)) : '--'
                const applicationQuantity = record.changeType === 3 ? '--' : price
                return getColSpan(record, applicationQuantity, text)
            }
        },
        {
            title: '相近机型型号',
            width: 150,
            dataIndex: 'similarModel',
            render: (text: string, record: any) => getColSpan(record, text ?? '--')
        },
        {
            title: '相近机型编码',
            width: 150,
            dataIndex: 'similarCode',
            render: (text: string, record: any) => getColSpan(record, text ?? '--')
        },

    
    ]
}

const getCategoryTreeHandler = async () => {
    try {
        const res = await getAuthorizationCategoryTree()
        if (!res || !res.data) {
            return []
        }
        return res.data
    } catch (error) {
        console.error('Failed to fetch category tree:', error)
        return []
    }
}
const cateOptions = await getCategoryTreeHandler()
const chooseSchema = () => {
    const inputList: Schema = {
        categoryIdList: {
            title: '类目',
            type: 'array',
            widget: 'cascader',
            cellSpan: 2,
            placeholder: '请输入类目',
            props: {
                multiple: true,
                showSearch: true,
                fieldNames: {
                    label: 'name',
                    value: 'id',
                    children: 'children'
                },
                options: cateOptions,
                style: { width: '100%' },
                showCheckedStrategy: 'SHOW_CHILD',
                maxTagCount: 'responsive',
                displayRender: (label: string[]) => label.join('/')
            }
        },
        modelAllLike: {
            title: '商品型号',
            type: 'string',
            max: 100,
            placeholder: '请输入型号'
        },
    }
    return inputList
}

export { EXPORT_TYPE, EXPORT_TYPE_MAP, getChooseCommodity, getExportName, schemaConfig, changeApplyTableColumns, chooseSchema }
