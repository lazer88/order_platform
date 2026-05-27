import { Schema, SchemaBase } from '@/components/form-render'
import { ACTION, ColumnsHandlerProps } from './interface'
import { BaseType, Popover, Space, Typography } from '@shared/deps/antd'
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { CN_BOOLEAN } from '@/const'
import themeConfigToken from '@/const/theme-config-token'
import dayjs from '@shared/deps/dayjs'
import Template from '@/components/template'

const keys = `finance_invoice_application_status,finance_invoice_application_invoice_status,finance_invoice_type,finance_invoice_application_invoice_kind,global_bank,finance_invoice_application_category`
const dict = await DictHandler(keys, { structure: ObjectMapStructure, valueToNumber: true })

const properties: SchemaBase = {
	codeAllLike: {
		type: 'string',
		title: '申请单号',
		placeholder: '请输入申请单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	applicationStatusList: {
		type: 'array',
		title: '申请状态',
		placeholder: '请选择申请状态',
		widget: 'select',
		props: {
			allowClear: true,
			mode: 'multiple',

			maxTagCount: 'responsive',
			options: dict.map.finance_invoice_application_status
		}
	},
	invoiceStatusList: {
		type: 'array',
		title: '发票状态',
		placeholder: '请选择发票状态',
		widget: 'select',
		props: {
			allowClear: true,
			mode: 'multiple',

			maxTagCount: 'responsive',
			options: dict.map.finance_invoice_application_invoice_status
		}
	},
	invoiceTypeList: {
		type: 'array',
		title: '开票类型',
		placeholder: '请选择开票类型',
		widget: 'select',
		props: {
			allowClear: true,
			mode: 'multiple',

			maxTagCount: 'responsive',
			options: dict.map.finance_invoice_type
		}
	},
	invoiceTitleAllLike: {
		type: 'string',
		title: '发票抬头',
		placeholder: '请输入发票抬头',
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	taxpayerCodeAllLike: {
		type: 'string',
		title: '纳税人识别号',
		placeholder: '请输入纳税人识别号',
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	applicantNameAllLike: {
		type: 'string',
		title: '申请人',
		placeholder: '请输入申请人',
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	invoiceNoAllLike: {
		type: 'string',
		title: '发票号码',
		placeholder: '请输入发票号码',
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	invoiceDate: {
		type: 'array',
		title: '开票时间',
		widget: 'dateRange',
		props: {
			allowClear: true
		}
	},
	commodityModelAllLike: {
		type: 'string',
		title: '商品型号',
		placeholder: '请输入商品型号',
		rules: [{ min: 5, message: '请输入至少5个字符' }, ...CN_BOOLEAN],
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	priceCodeAllLike: {
		type: 'string',
		title: '价格编号',
		placeholder: '请输入价格编号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	saleCodeAllLike: {
		type: 'string',
		title: '销售单号',
		placeholder: '请输入销售单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	orderInfoCodeAllLike: {
		type: 'string',
		title: '订单号',
		placeholder: '请输入订单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	orderInfoLineCodeAllLike: {
		type: 'string',
		title: '订单行号',
		placeholder: '请输入订单行号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	deliveryInfoCodeAllLike: {
		type: 'string',
		title: '发货单号',
		placeholder: '请输入发货单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	deliveryLineCodeAllLike: {
		type: 'string',
		title: '发货单行号',
		placeholder: '请输入发货单行号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	invoiceCategoryList: {
		type: 'array',
		title: '品类',
		placeholder: '请选择发票类别',
		widget: 'select',
		props: {
			allowClear: true,
			mode: 'multiple',
			maxTagCount: 'responsive',
			options: dict.map.finance_invoice_application_category
		}
	}
}

enum EXPORT_TYPE {
	PART = 1,
	ALL = 2
}

const EXPORT_TYPE_MAP = {
	[EXPORT_TYPE.PART]: '已选择',
	[EXPORT_TYPE.ALL]: '全部'
}

const { colorPrimary, colorSuccess, colorWarning, colorError } = themeConfigToken
const invoiceStatusColorMap: Record<string, string> = {
	175: colorWarning,
	176: colorPrimary,
	177: colorError,
	178: colorSuccess,
	179: colorError
}

const columns: ColumnsHandlerProps = config => {
	const { actions } = config
	return [
		{
			align: 'center',
			fixed: 'left',
			width: 60,
			title: '序号',
			render: (value, record, index) => index + 1
		},
		{
			fixed: 'left',
			width: 250,
			title: '操作',
			dataIndex: 'statusActionList',
			render: (value: ACTION[], record) => {
				const list = actions.filter(item => value.includes(item.title))
				return (
					<Space size={8}>
						{list.map((item, index) => {
							const { title, type, key, onClick } = item
							return (
								<Template type="btn" src={key} key={index}>
									<Typography.Link type={type} onClick={() => onClick(record)}>
										{title}
									</Typography.Link>
								</Template>
							)
						})}
					</Space>
				)
			}
		},
		{
			title: '申请单号',
			dataIndex: 'code'
		},
		{
			title: '品类',
			dataIndex: 'invoiceCategory',
			render: value => {
				return dict.finance_invoice_application_category?.[value] || '--'
			}
		},
		{
			width: 120,
			title: '申请状态',
			dataIndex: 'applicationStatus',
			render: (value, record) => {
				const { processInstanceName } = record
				const STATUS_COLOR: Record<string, BaseType> = {
					21: 'warning',
					23: 'danger',
					24: 'success'
				}
				return (
					<Space direction="vertical" size={0}>
						<Typography.Link type={STATUS_COLOR[value]} strong>
							{dict.finance_invoice_application_status?.[value] || '--'}
						</Typography.Link>
						<Template open={!!processInstanceName}>
							<Typography.Text type="secondary">({processInstanceName})</Typography.Text>
						</Template>
					</Space>
				)
			}
		},
		{
			title: '销售方主体',
			dataIndex: 'sellerSubjectName',
			ellipsis: {
				showTitle: true
			},
			render: value => {
				value = '珠海格力电器股份有限公司香洲分公司'
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			width: 120,
			title: '发票状态',
			dataIndex: 'invoiceStatus',
			render: value => {
				const STATUS_COLOR: Record<string, BaseType> = {
					175: 'warning',
					177: 'danger',
					178: 'success',
					179: 'danger'
				}
				return (
					<Space direction="vertical">
						<Typography.Link type={STATUS_COLOR[value]} strong>
							{dict.finance_invoice_application_invoice_status?.[value] || '--'}
						</Typography.Link>
					</Space>
				)
			}
		},
		{
			title: '开票类型',
			dataIndex: 'invoiceType',
			render: value => {
				return <span>{dict.finance_invoice_type?.[value]}</span>
			}
		},
		{
			width: 120,
			title: '发票种类',
			dataIndex: 'invoiceKind',
			render: value => {
				return <span>{dict.finance_invoice_application_invoice_kind?.[value]}</span>
			}
		},
		{
			title: '发票抬头',
			dataIndex: 'invoiceTitle',
			ellipsis: {
				showTitle: true
			},
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			title: '购方纳税人识别号',
			dataIndex: 'taxpayerCode'
		},
		{
			title: '发票号码',
			dataIndex: 'invoiceNo',
			render: value => {
				return value || '--'
			}
		},
		{
			title: '开票日期',
			dataIndex: 'invoiceDate',
			sorter: (a, b) => (a.invoiceDate ?? 0) - (b.invoiceDate ?? 0),
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD') : '--'
			}
		},
		{
			title: '申请人',
			dataIndex: 'applicantName',
			ellipsis: {
				showTitle: true
			},
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			title: '申请人组织',
			dataIndex: 'applicantOwnerOrgPath',
			ellipsis: {
				showTitle: true
			},
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			width: 180,
			title: '申请时间',
			dataIndex: 'applicationTime',
			sorter: (a, b) => (a.applicationTime ?? 0) - (b.applicationTime ?? 0),
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			width: 180,
			title: '创建时间',
			dataIndex: 'createdTime',
			sorter: (a, b) => (a.createdTime ?? 0) - (b.createdTime ?? 0),
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		}
	]
}

export { dict, properties, EXPORT_TYPE, EXPORT_TYPE_MAP, columns }
