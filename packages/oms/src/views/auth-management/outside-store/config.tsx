import AuthWrapper from '@/components/auth-wrapper'
import { Schema } from '@/components/form-render'
import { Popover, Space, Switch, Typography } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
const { Text, Link } = Typography
export type Columns = {
	id: number
	isEnable?: boolean
	warehouseName?: string
	warehouseCode?: string
	provinceName?: string
	cityName?: string
	areaName?: string
	townName?: string
	detailedAddress?: string
	consigneeName?: string
	consigneePhoneNumber?: string
	createdTime?: number
}

export const schemaContarct: Schema = {
	type: 'object',
	column: 4,
	labelWidth: 80,
	displayType: 'row',
	properties: {
		warehouseName: {
			type: 'string',
			title: '仓库名称',
			placeholder: '请输入仓库名称',
			max: 16
		},
		search: {
			span: 18,
			type: 'html',
			widget: 'searchBtnPage'
		}
	}
}
export const tabColumns = ({
	seeDetail,
	editAuth,
	changeStatus
}: {
	seeDetail: (e: Columns) => void
	editAuth: (e: Columns) => void
	changeStatus: (e: Columns) => void
}) => {
	const columns: ColumnsType<Columns> = [
		{
			width: 70,
			title: '序号',
			fixed: 'left',
			dataIndex: 'key',
			render: (text: string, record: Columns, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			fixed: 'left',
			dataIndex: 'operations',
			width: 180,
			render: (text: string, record: Columns) => {
				return (
					<Space size={8}>
						<AuthWrapper permissionId="/auth-management/outside-store/detail">
							<Link onClick={e => seeDetail(record)}>查看</Link>
						</AuthWrapper>
						<AuthWrapper permissionId="/auth-management/outside-store/edit">
							<Link onClick={e => editAuth(record)}>编辑</Link>
						</AuthWrapper>
						<AuthWrapper permissionId="/auth-management/outside-store/status">
							<Switch
								onChange={() => changeStatus(record)}
								checkedChildren="已启用"
								unCheckedChildren="已停用"
								checked={record.isEnable}
							></Switch>
						</AuthWrapper>
					</Space>
				)
			}
		},
		{
			title: '仓库名称',
			width: 140,
			dataIndex: 'warehouseName',
			ellipsis: true,
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
			// render: (text: string) => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '仓库代码',
			dataIndex: 'warehouseCode',
			width: 100,
			ellipsis: true,
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
			// render: text => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '省',
			dataIndex: 'provinceName',
			width: 100
		},
		{
			title: '市',
			dataIndex: 'cityName',
			width: 100
		},
		{
			title: '区',
			dataIndex: 'areaName',
			width: 100
		},
		{
			title: '县/街道',
			dataIndex: 'townName',
			width: 140
		},
		{
			title: '详细地址',
			dataIndex: 'detailedAddress',
			width: 180,
			ellipsis: true,
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			title: '收货人姓名',
			width: 130,
			dataIndex: 'consigneeName',
			ellipsis: true,
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			title: '收货人电话',
			width: 130,
			dataIndex: 'consigneePhoneNumber'
		},
		{
			title: '创建时间',
			sorter: (a: any, b: any) => {
				return +new Date(a.createdTime) - +new Date(b.createdTime)
			},
			width: 160,
			dataIndex: 'createdTime',
			render: text => <div>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : ''}</div>
		}
	]
	return columns
}
