import { Columns, ColumnsMergeProps } from './interface'
import { Popover } from 'antd'
import dayjs from 'dayjs'
import Icon, { CustomIconComponentProps } from '@ant-design/icons/lib/components/Icon'
import { formatFileSize } from './util'

enum STATUS {
	WAIT = 1,
	UPLOAD = 2,
	PAUSE = 3,
	FAIL = 4,
	DONE = 5
}

const MAC_COUNT_SIZE = 100 // 上传队列最大文件上传数
const MAX_SIZE = 1024 * 10 // 10MB
const CHUNK_SIZE = 1024 * 1024 * 10 // 切片大小5MB

const FolderOpenTwoTone = (props: Partial<CustomIconComponentProps>) => {
	const component = () => (
		<svg width="30" height="30" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
			<path
				d="M7.88867 10C7.88867 9.44772 8.33639 9 8.88867 9H15.3274C15.7862 9 16.1862 9.3123 16.2975 9.75746L17.8304 15.8891H7.88867V10Z"
				fill="#e9e6f2"
				stroke="#503fa6"
				strokeWidth="2"
			/>
			<rect
				x="7.88867"
				y="13.4443"
				width="20.2228"
				height="13.5559"
				rx="2"
				fill="#e9e6f2"
				stroke="#503fa6"
				strokeWidth="2"
			/>
		</svg>
	)
	return <Icon component={component} {...props} />
}

const columns: ColumnsMergeProps<Partial<Columns>> = config => [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (_, record, index) => index + 1
	},
	{
		width: 150,
		title: '操作',
		render: (_, record) => {
			if (config.actions) {
				const View = config.actions
				return <View {...record} />
			}
		}
	},
	{
		title: '文件名称',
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
		width: 120,
		title: '文件大小',
		dataIndex: 'size',
		render: value => {
			return formatFileSize(value)
		}
	},
	{
		width: 180,
		title: '上传时间',
		dataIndex: 'createdTime',
		defaultSortOrder: 'descend',
		sorter: (a, b) => {
			const aTime = dayjs(a.createdTime).valueOf()
			const bTime = dayjs(b.createdTime).valueOf()
			return aTime - bTime
		},
		render: value => {
			return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
		}
	}
]

export { STATUS, MAC_COUNT_SIZE, MAX_SIZE, CHUNK_SIZE, FolderOpenTwoTone, columns }
