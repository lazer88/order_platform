import { ColumnsType } from '@shared/deps/antd'
import { ACP, Columns } from './interface'
import { Tooltip } from '@shared/deps/antd'
import { createContext } from '@shared/deps/react'
import dayjs from '@shared/deps/dayjs'
import FileShow from '@/components/file-show'
import themeConfigToken from '@/const/theme-config-token'

const AContext = createContext<Partial<ACP>>({})

const columns: ColumnsType<Columns> = [
	{
		width: 80,
		title: '序号',
		dataIndex: 'key'
	},
	{
		title: '节点名称',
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
		title: '动作名称',
		dataIndex: 'actionName',
		render: (value, { actionType }) => {
			const statusColor: Record<number, string> = {
				1: themeConfigToken.colorPrimary,
				2: themeConfigToken.colorError,
				3: themeConfigToken.colorError,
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
		title: '处理时间',
		dataIndex: 'createdTime',
		render: value => dayjs(value).format('YYYY-MM-DD HH:mm:ss')
	},
	{
		width: 300,
		title: '附件',
		dataIndex: 'fileList',
		render: value => {
			return (
				<FileShow
					file={value.map((obj: { fileName: string; fileUrl: string }) => {
						return {
							name: obj.fileName,
							size: 99,
							src: obj.fileUrl
						}
					})}
				/>
			)
		}
	}
]

export { AContext, columns }
