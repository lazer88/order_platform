import { ColumnsType } from '@shared/deps/antd'
import { ACP, Columns } from './interface'
import { Popover } from '@shared/deps/antd'
import { createContext } from '@shared/deps/react'
import dayjs from '@shared/deps/dayjs'
import FileShow from '@/components/file-show'
import themeConfigToken from '@/const/theme-config-token'

const AContext = createContext<Partial<ACP>>({})

const columns: ColumnsType<Columns> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (_, record, index) => index + 1
	},
	{
		title: '节点名称',
		dataIndex: 'taskName',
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
		title: '审批人',
		dataIndex: 'assigneeName',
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
		title: '动作名称',
		dataIndex: 'actionName',
		ellipsis: {
			showTitle: true
		},
		render: (value, { actionType }) => {
			const { colorPrimary, colorError } = themeConfigToken
			const statusColor: Record<number, string> = {
				1: colorPrimary,
				2: colorError,
				3: colorError
			}
			const content = <span style={{ fontWeight: '600', color: statusColor[actionType] }}>{value}</span>
			return (
				<Popover content={content} placement="topLeft">
					{content}
				</Popover>
			)
		}
	},
	{
		title: '审批意见',
		dataIndex: 'content',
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
		title: '处理时间',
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

export { AContext, columns }
