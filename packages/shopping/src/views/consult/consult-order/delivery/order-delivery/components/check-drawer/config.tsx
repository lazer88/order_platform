import { Table, TableColumnProps, Tooltip } from '@shared/deps/antd'
import { IListConfigListItem, IOrderDeliveryReplyRecordListItem } from '../../interface'
import dayjs from '@shared/deps/dayjs'
import Description from '../description'
import { secondaryConsultFormConfig } from '../../second.config'
import Template from '@/components/template'
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from '@/components/approval/interface'
import themeConfigToken from '@/const/theme-config-token'
import FileShow from '@/components/file-show'

enum REPLY_ACTION_TYPE {
	AGREE = 1,
	REJECT = 2,
	FINISH = 3
}

const REPLY_ACTION_TYPE_MAP: Record<
	REPLY_ACTION_TYPE,
	{
		label: string
		color: string
	}
> = {
	[REPLY_ACTION_TYPE.AGREE]: {
		label: '接单',
		color: '#503FA6'
	},
	[REPLY_ACTION_TYPE.REJECT]: {
		label: '已驳回',
		color: '#F03C3C'
	},
	[REPLY_ACTION_TYPE.FINISH]: {
		label: '已完结',
		color: '#45AF2E'
	}
}

export const checkConsultTableColumn: (dict: any) => TableColumnProps<IOrderDeliveryReplyRecordListItem>[] = (
	dict: any
) => [
	{
		title: '序号',
		render: (v, _, i) => {
			return i + 1
		}
	},
	{
		title: '处理人',
		dataIndex: 'processedByName',
		render: (v, record) => {
			if (!v) {
				return '--'
			}
			return `${v}（${record.processedByOrgPath}）`
		}
	},
	{
		title: '处理时间',
		dataIndex: 'createdTime',
		render: v => {
			return v ? dayjs(v).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	{
		title: '动作',
		dataIndex: 'actionType',
		render: (v: REPLY_ACTION_TYPE) => {
			if (!v) {
				return '--'
			}
			return (
				<span style={{ color: REPLY_ACTION_TYPE_MAP[v]?.color, fontWeight: 600 }}>
					{dict?.consult_action_type?.[v] ?? '--'}
				</span>
			)
		}
	},
	{
		title: '描述',
		dataIndex: 'description'
	}
]

// 渲染二类订单咨询内容
export const orderDeliveryCheckSecondContent = (props: {
	data: any
	isFinish: boolean
	dict?: any
	visibleFieldTags?: string[]
    isApprove: boolean
}) => {
	const { data, isFinish, dict, isApprove } = props
	let configList = secondaryConsultFormConfig()
	if (!data?.isRepeatConsult) {
		// 是否重复咨询否，去掉表格
		configList = configList.filter(i => i.key !== 'itemHistoryConsultList')
	}
	return (
		<>
			<div className="mb-64">
				<Description
					title="咨询内容"
					data={data}
					configList={configList}
					ellipsisExclude={['file', 'selectionChecklist', 'itemHistoryConsultList']}
				/>
			</div>
			{/* <Template open={isFinish || isApprove}> */}
			<Template open={isFinish}>
				<div className="mb-64">
					<Description
						title="答复内容"
						data={data?.replyDeviceDetailsVO}
						configList={secondAnswerConfigList({
							dict
						})}
						ellipsisExclude={['deviceDetailVOList', 'additionalNotes']}
					/>
				</div>
			</Template>
		</>
	)
}

// 二类答复内容
const secondAnswerConfigList = (props: { dict?: any }): IListConfigListItem[] => {
	const { dict } = props

	const deviceColumns = deviceDetailColumns(dict)

	return [
        {
            label: '答复选项',
            key: 'secondClassReplyOption',
            span: 24,
            labelStyle: {
				flex: '0 0 11%'
			},
            render: v => {
                return v?.secondClassReplyOption ? dict?.consult_second_class_reply_option?.[v.secondClassReplyOption] : '--'
            }
        },
		{
			label: '二类订单商品列表',
			key: 'deviceDetailVOList',
			labelCol: 3,
			wrapperCol: 21,
			span: 24,
			labelStyle: {
				flex: '0 0 11%'
			},
			render: v => {
				return (
					<Table
						scroll={{
							x: 'max-content'
						}}
						columns={deviceColumns}
						dataSource={v?.deviceDetailVOList}
						pagination={false}
					/>
				)
			}
		},
		{
			label: '报价单有效期(月)',
			key: 'requestValidityPeriod',
			span: 8,
			render: v => {
				return v?.requestValidityPeriod ? `${v.requestValidityPeriod} 自输出之日起` : '--'
			}
		},
		{
			label: '本报价单含税',
			key: 'quoteIncludesTax',
			span: 8,
			render: v => {
				return v?.quoteIncludesTax ? `${v.quoteIncludesTax}% 含简易包装费、运费` : '--'
			}
		},
		{
			label: '补充说明',
			key: 'additionalNotes',
			span: 24,
			labelStyle: {
				flex: '0 0 11%'
			}
		}
	]
}

// 设备明细列表
const deviceDetailColumns = (dict?: any, visibleFieldTags?: string[]): TableColumnProps<any>[] => {
	const columns: TableColumnProps<any>[] = [
		{
			title: '序号',
			width: 100,
			render: (v, _, i) => {
				return i + 1
			}
		},
		{
			title: '机组名称(系列)',
			width: 200,
			dataIndex: 'series',
			render: v => {
				return v ?? '--'
			}
		},
		{
			title: '设备编号',
			width: 100,
			dataIndex: 'deviceNum',
			render: v => {
				return v ?? '--'
			}
		},
		{
			title: '机组型号',
			width: 100,
			dataIndex: 'unitModel',
			render: v => {
				return v ?? '--'
			}
		},
		{
			title: '产品类型',
			width: 100,
			dataIndex: 'productType',
			render: v => {
				const color = v == 1 ? '#45AF2E' : '#F1761C'
				const text = dict?.consult_reply_device_details_product_type?.[v]
				return text ? <span style={{ color }}>{text}</span> : '--'
			}
		},
		{
			title: '货期(天)',
			width: 100,
			dataIndex: 'deliveryTime',
			render: v => {
				return v ?? '--'
			}
		},
		{
			title: '额定风量(m³/h)',
			width: 150,
			dataIndex: 'ratedAirflow',
			render: v => {
				return v ?? '--'
			}
		},
		{
			title: '数量',
			width: 100,
			dataIndex: 'quantity'
		},
		{
			title: '出厂形式',
			width: 100,
			dataIndex: 'factoryForm',
			render: v => {
				return v ?? '--'
			}
		}
		// {
		// 	title: '机组价格(含税)元/台',
		// 	width: 170,
		// 	dataIndex: 'unitPriceInclTax'
		// },
		// {
		// 	title: '电气价格(含税)元/台',
		// 	width: 170,
		// 	dataIndex: 'unitElectricalPriceInclTax'
		// },
		// {
		// 	title: '散件拼装费(含税)元/台',
		// 	width: 200,
		// 	dataIndex: 'unitSparePartsPriceInclTax'
		// },
		// {
		// 	title: '机组汇总单价(含税)元/台',
		// 	width: 200,
		// 	dataIndex: 'totalUnitPriceInclTax'
		// },
		// {
		// 	title: '小计(含税)元',
		// 	width: 150,
		// 	dataIndex: 'subtotalInclTax'
		// },
		// {
		// 	title: '拼装费总价(含税)元',
		// 	width: 180,
		// 	dataIndex: 'assemblyFeeTotalInclTax'
		// },
		// {
		// 	title: '出厂价(元/台)',
		// 	width: 150,
		// 	dataIndex: 'factoryPrice'
		// }
	]
	// const filterColumns = columns.filter(item => {
	// 	if (!item.dataIndex) {
	// 		return true
	// 	}
	// 	return visibleFieldTags?.includes(item.dataIndex as string)
	// })
	return columns
}

// 审批意见
export const orderDeliveryApprovalColumns: ColumnsType<Columns> = [
	{
		width: 80,
		title: '序号',
		render: (v, record, index) => {
			return index + 1
		}
	},
	{
		title: '审批节点名称',
		dataIndex: 'taskName',
		ellipsis: {
			showTitle: false
		},
		render: value => {
			return (
				<Tooltip title={value} placement="topLeft" color="#fff" styles={{
                                body: { color: '#333' }
                            }}>
					{value}
				</Tooltip>
			)
		}
	},
	{
		title: '审批人',
		dataIndex: 'assigneeName'
	},
	{
		title: '审批结果',
		dataIndex: 'actionName',
		render: (value, { actionType }) => {
			const statusColor: Record<number, string> = {
				1: themeConfigToken.colorPrimary,
				2: themeConfigToken.colorError,
				3: themeConfigToken.colorError
			}
			return <span style={{ fontWeight: '600', color: statusColor[actionType] }}>{value}</span>
		}
	},
	{
		title: '审批意见',
		dataIndex: 'content',
		ellipsis: {
			showTitle: false
		},
		render: value => {
			return (
				<Tooltip title={value} placement="topLeft" color="#fff" styles={{
                                body: { color: '#333' }
                            }}>
					{value}
				</Tooltip>
			)
		}
	},
	{
		width: 200,
		title: '审批时间',
		dataIndex: 'createdTime',
		render: value => dayjs(value).format('YYYY-MM-DD HH:mm:ss')
	},
	{
		title: '附件',
		dataIndex: 'fileList',
		render: (value?: Partial<{ fileName: string; fileUrl: string }>[]) => {
			const files = value?.map(item => ({
				name: item.fileName ?? '',
				src: item.fileUrl,
			}))
			return <FileShow file={files} />
		}
	}
]
