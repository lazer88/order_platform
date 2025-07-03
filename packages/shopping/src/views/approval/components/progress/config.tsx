import { Popover, Typography } from '@shared/deps/antd'
import { QuestionOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons'
import { ColumnsType } from '@shared/deps/antd'
import { Columns, ProgressProps } from './interface'
import themeConfigToken from '@/const/theme-config-token'
import FileShow from '@/components/file-show'
import Template from '@/components/template'
import { getApprovalProgress } from '@/api/approval'

const STATUS_TAG_COLOR: Record<string, string> = {
	0: 'processing',
	1: 'processing',
	2: 'success',
	3: 'error'
}
const STATUS_BG_COLOR: Record<string, string> = {
	1: themeConfigToken.colorLink,
	2: themeConfigToken.colorSuccess,
	3: themeConfigToken.colorError
}
const STATUS_ICON_SIZE = 6
const STATUS_ICON: Record<string, JSX.Element> = {
	1: <QuestionOutlined style={{ fontSize: STATUS_ICON_SIZE }} />,
	2: <CheckOutlined style={{ fontSize: STATUS_ICON_SIZE }} />,
	3: <CloseOutlined style={{ fontSize: STATUS_ICON_SIZE }} />
}

const { Link, Text } = Typography

const columns: ColumnsType<Partial<Columns>> = [
	{
		width: 60,
		align: 'center',
		title: '序号',
		render: (value, record, index) => {
			return index + 1
		}
	},
	{
		title: '审批人',
		dataIndex: 'assigneeName',
		ellipsis: true,
		render: value => {
			return (
				<Popover content={value} placement="topLeft">
					{value || '--'}
				</Popover>
			)
		}
	},
	{
		title: '审批动作',
		dataIndex: 'actionName',
		render: (value, record) => {
			const { actionType } = record
			const Tag = actionType === 1 ? Link : Text
			return (
				<Template open={value} fillers={'--'}>
					<Tag type={actionType === 2 ? 'danger' : void 0} strong>
						{value}
					</Tag>
				</Template>
			)
		}
	},
	{
		title: '审批意见',
		dataIndex: 'content',
		ellipsis: true,
		render: value => {
			return (
				<Popover content={value} placement="topLeft" styles={{ body: { width: 'auto', maxWidth: 220 } }}>
					{value || '--'}
				</Popover>
			)
		}
	},
	{
		width: 130,
		title: '附件',
		dataIndex: 'fileList',
		render: value => {
			return (
				<Template open={value?.length} fillers={'--'}>
					<FileShow
						showNum={2}
						file={value?.map((obj: { fileName: string; fileUrl: string }, index: number) => ({
							name: obj.fileName,
							src: obj.fileUrl,
							key: index
						}))}
					/>
				</Template>
			)
		}
	}
]

const getProgress = (id?: string, showProgressName?: boolean) => {
	return new Promise<Partial<ProgressProps> | undefined>((resolve, reject) => {
		const params = {
			processInstanceId: id,
			showProgressName
		}
		getApprovalProgress<Partial<ProgressProps> | null>(params)
			.then(({ data }) => {
				const { status, taskProgressInfo } = data ?? {}
				const taskInfo = taskProgressInfo?.map(item => {
					const { createdTime, detail, ...itemCopy } = item
					const children = detail?.map((ci, index) => {
						return {
							...ci,
							key: index
						}
					})
					const status = createdTime ? (children?.some(({ actionType }) => actionType === 2) ? 3 : 2) : 1
					return {
						...itemCopy,
						createdTime,
						children,
						status
					}
				})
				resolve({ status, taskProgressInfo: taskInfo })
			})
			.catch(reject)
	})
}

export { STATUS_BG_COLOR, STATUS_TAG_COLOR, STATUS_ICON, columns, getProgress }
