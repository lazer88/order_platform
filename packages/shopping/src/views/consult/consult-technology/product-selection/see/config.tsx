import themeConfigToken from "@/const/theme-config-token"
import { Descriptions, Popover, Tooltip } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { IPricingReplies } from "../interface"
import { ITodoTasks } from "../../other/interface"
import FileShow from "@/components/file-show"

type Columns = {
    processedByOrgPath: string
	id: number
}

// type ApproveColumns = {
//     actionType: number
// }

const formLabel = (required: boolean, value: string) => {
    return (
        <span >
        {
            required === true ? <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span> : <></>
        }
        {value}:
    </span>
    )
}

const DescripItem = (label: JSX.Element | string, children: JSX.Element) =>{
    return(
        <Descriptions.Item
            styles={{
                label: {
                    justifyContent: 'right',
                    width: 130,
					fontWeight: 'bold'
                }
            }}
            label={label}
        >
            {children}
        </Descriptions.Item>
    )
}

const actionColor: Record<string, string> = {
    '接单': '#503FA6',
    '已驳回': '#F03C3C',
    '已完结': '#45AF2E'
}

const tabColumns: ColumnsType<Columns> = [
    {
        title: '序号',
        dataIndex: 'index',
        render: (_, __, i) => i +1,
        fixed: 'left'
    },
    {
        title: '处理人',
        dataIndex: 'processedByName',
        render: (text, record) => {
            return <span>{`${text}（${record?.processedByOrgPath}）`}</span>
        },
    },
    {
        title: '处理时间',
        dataIndex: 'createdTime',
        render: text => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
        title: '动作',
        dataIndex: 'action',
        render: (text:string) => {
            return <span style={{ color: actionColor?.[text] , fontWeight: 600}}>{text}</span>
        },
    },
    {
        title: '描述',
        dataIndex: 'description',
        render: text => text,
    },
]

// 审批意见
export const approvalColumns: ColumnsType<ITodoTasks> = [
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
				src: item.fileUrl
			}))
			return <FileShow file={files} />
		}
	}
]

const pricingRepliesColumns = (dict: any) => {
	const columns: ColumnsType<IPricingReplies> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'index',
			render: (value, record, index) => {
				return index + 1
			}
		},
		// {
		// 	title: '物料编码',
		// 	dataIndex: 'code',
		// 	width: 160,
		// 	ellipsis: { showTitle: true },
		// 	render: value => {
		// 		return (
		// 			<Popover content={value} placement="topLeft">
		// 				{value}
		// 			</Popover>
		// 		)
		// 	}
		// },
		{
			title: '类型',
			dataIndex: 'type',
			width: 160,
			ellipsis: { showTitle: true },
			render: text => {
				// const options: Record<number, string> = {
				// 	1: '增加物料',
				// 	2: '删减物料',
				// 	3: '参考机型'
				// }
				return text ? dict?.consult_adjustment_type?.[text] : '--'
			}
		},
		{
			title: '生产用编码',
			dataIndex: 'code',
			width: 160,
			render: text => text ? text : '--'
		},
		{
			title: '型号/名称',
			dataIndex: 'modelOrName',
			width: 160,
			render: text => text ? text : '--'
		},
		{
			title: '商品编码(顶层码)',
			dataIndex: 'commodityCode',
			width: 160,
			render: text => text ? text : '--'
		},
		{
			title: '单位',
			dataIndex: 'unit',
			width: 160,
			render: text => text ? text : '--'
		},
		{
			title: '数量',
			dataIndex: 'qty',
			width: 150,
			render: text => text ? text : '--'
		},
	]
	return columns
}



export { formLabel, DescripItem, tabColumns, actionColor, pricingRepliesColumns}
export type { Columns }