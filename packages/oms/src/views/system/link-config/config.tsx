import { Schema } from '@/components/form-render'
import { CN_BOOLEAN, ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import type { ColumnsType } from '@shared/deps/antd'
import { formatTime, getDictInfo } from '@/utils/common'
import { Link } from 'react-router-dom'
import AuthWrapper from '@/components/auth-wrapper'
import { Popover } from '@shared/deps/antd'
import { STRUCTURE } from '@/utils/dict.handler'

type ColumnsProps = {
	id: number
	name: string
	type: string
	createdByName: string
	createTime: number
	updateTime: number
}

const tool_link_type = await getDictInfo('tool_link_type', false, STRUCTURE.OBJECT)

const schema: Schema = {
	type: 'object',
	displayType: 'row',
	column: 4,
	labelCol: 6,
	fieldCol: 18,
	properties: {
		linkNameAllLike: {
			type: 'string',
			title: '链路名称',
			placeholder: '请输入链路名称',
			rules: CN_BOOLEAN,
			props: {
				maxLength: 30
			}
		},
		createdNameAllLike: {
			type: 'string',
			title: '创建人',
			placeholder: '请输入创建人',
			rules: CN_BOOLEAN,
			props: {
				maxLength: 10
			}
		},
		btn: {
			type: 'html',
			span: 12,
			fieldCol: 24,
			widget: 'searchBtnPage'
		}
	}
}

const columns: (
	onOpenHistoricalVersion: (id: number) => void
) => ColumnsType<ColumnsProps> = onOpenHistoricalVersion => [
	{
		width: 70,
		title: '序号',
		dataIndex: 'id',
		render: (_, __, i) => {
			return `${i + 1}`
		}
	},
	{
		title: '操作',
		dataIndex: 'btn',
		render: (_, reaord) => {
			return (
				<div className="table-operate-content">
					<AuthWrapper permissionId="/system/link-config/see">
						<Link to={toAdminPath('/system/link-config/see')} state={{ type: 'see', id: reaord.id }}>
							查看
						</Link>
					</AuthWrapper>
					<AuthWrapper permissionId="/system/link-config/update">
						<Link to={toAdminPath('/system/link-config/update')} state={{ type: 'update', id: reaord.id }}>
							编辑
						</Link>
					</AuthWrapper>
					<AuthWrapper permissionId="/system/link-config/version">
						<button className="operate-btn" onClick={() => onOpenHistoricalVersion(reaord.id)}>
							历史版本
						</button>
					</AuthWrapper>
				</div>
			)
		}
	},
	{
		title: '链路名称',
		dataIndex: 'name',
		ellipsis: true,
		render: value => (
			<Popover content={value} placement="topLeft">
				{value}
			</Popover>
		)
	},
	{
		title: '链路类型',
		dataIndex: 'type',
		render: value => {
			return tool_link_type[value]
		}
	},
	{
		title: '创建人',
		dataIndex: 'createdByName'
	},
	{
		title: '创建时间',
		dataIndex: 'createdTime',
		render: value => formatTime(value)
	},
	{
		title: '更新时间',
		dataIndex: 'updatedTime',
		render: value => formatTime(value)
	}
]

const versionColumns: ColumnsType<{ id: number; version: number }> = [
	{
		title: '序号',
		dataIndex: 'id',
		render: (_, __, i) => {
			return `${i + 1}`
		}
	},
	{
		title: '操作',
		dataIndex: 'btn',
		render: (_, reaord) => {
			return (
				<Link to={toAdminPath('/system/link-config/see')}
					state={{ type: 'see', id: reaord.id, version: reaord.version }}
				>
					查看
				</Link>
			)
		}
	},
	{
		title: '版本号',
		dataIndex: 'version'
	}
]

export { schema, columns, versionColumns }
