import { Popover, Progress, Tag } from '@shared/deps/antd'
import { ColumnsMergeProps, OssChunkUpload } from '../interface'
import { STATUS } from './upload-manager'
import { formatFileSize } from '../util'
import Icon, { CustomIconComponentProps } from '@ant-design/icons/lib/components/Icon'
import _ from 'lodash'

const STATUS_NAME = {
	[STATUS.WAIT]: '等待上传',
	[STATUS.UPLOAD]: '上传中',
	[STATUS.PAUSE]: '暂停',
	[STATUS.FAIL]: '上传失败',
	[STATUS.DONE]: '上传完成'
}

const STATUS_TAG: Record<STATUS, string> = {
	[STATUS.WAIT]: 'default',
	[STATUS.UPLOAD]: 'processing',
	[STATUS.PAUSE]: 'warning',
	[STATUS.FAIL]: 'error',
	[STATUS.DONE]: 'success'
}

const columns: ColumnsMergeProps<Partial<OssChunkUpload>> = config => [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (text, record, index) => index + 1
	},
	{
		width: 140,
		title: '操作',
		render: (value, record) => {
			if (config.actions) {
				const Actions = config.actions
				return <Actions {...record} />
			}
		}
	},
	{
		title: '进度',
		dataIndex: 'progress',
		render: value => {
			return <Progress size="small" percent={value} status="active" />
		}
	},
	{
		title: '文件名',
		dataIndex: 'name',
		ellipsis: {
			showTitle: false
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
		title: '文件大小',
		dataIndex: 'size',
		render: value => {
			return formatFileSize(value)
		}
	},
	{
		title: '状态',
		dataIndex: 'status',
		render: (value: STATUS) => {
			return <Tag color={STATUS_TAG[value]}>{STATUS_NAME[value]}</Tag>
		}
	}
]

const CloudUploadOutlined = (props: Partial<CustomIconComponentProps>) => {
	const component = () => (
		<svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
			<path
				d="M11 27C11 26.4477 11.4477 26 12 26H24C24.5523 26 25 26.4477 25 27V30C25 30.5523 24.5523 31 24 31H12C11.4477 31 11 30.5523 11 30V27Z"
				fill="#e9e6f2"
			/>
			<path
				fillRule="evenodd"
				clipRule="evenodd"
				d="M10 27C10 25.8955 10.8954 25 12 25H24C25.1046 25 26 25.8955 26 27V30C26 31.1046 25.1046 32 24 32H12C10.8954 32 10 31.1046 10 30V27ZM24 27H12V30H24V27Z"
				fill="#503fa6"
			/>
			<path
				fillRule="evenodd"
				clipRule="evenodd"
				d="M18.5813 6.41517C18.2336 6.16682 17.7666 6.16682 17.4189 6.41517L6.53932 14.1863C5.74769 14.7517 6.14772 16 7.12056 16H11V21C11 21.5523 11.4477 22 12 22H24C24.5523 22 25 21.5523 25 21V16H28.8796C29.8525 16 30.2525 14.7517 29.4609 14.1863L18.5813 6.41517Z"
				fill="#e9e6f2"
			/>
			<path
				fillRule="evenodd"
				clipRule="evenodd"
				d="M16.8376 5.60144C17.533 5.10473 18.4671 5.10473 19.1625 5.60144L30.0421 13.3725C31.6253 14.5034 30.8253 17 28.8796 17H26V21C26 22.1046 25.1045 23 24 23H12C10.8954 23 9.99995 22.1046 9.99995 21V17H7.12051C5.17482 17 4.37477 14.5034 5.95803 13.3725L16.8376 5.60144ZM18 7.2289L7.12051 15H11.9999V21H24V15H28.8796L18 7.2289Z"
				fill="#503fa6"
			/>
		</svg>
	)
	return <Icon component={component} {...props} />
}

export { STATUS, columns, CloudUploadOutlined }
