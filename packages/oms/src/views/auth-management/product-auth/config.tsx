import { DrawerFormState } from '.'
import { ChangeEvent } from '@shared/deps/react'
import { ColumnsType } from '@shared/deps/antd'
import { Button, Popover, Space, Tooltip, Typography } from '@shared/deps/antd'
import AuthWrapper from '@/components/auth-wrapper'
import OverLine from '@/components/overLine'
import dayjs from '@shared/deps/dayjs'
import { Schema } from '@/components/form-render/interface'
const { Text, Link } = Typography

export type productColumns = {
	id: number
	objectType?: string
	orgName?: string
	userName?: string
	commodityName?: string
	createdByName?: string
	updatedByName?: string
	updatedTime?: string
}
//授权新增配置
export const authSchema = (setAddTeamVisible: any, setAddUserVisible: any) => {
	// 授权弹窗表单
	const schemaAuthFrom: Schema = {
		type: 'object',
		column: 4,
		labelWidth: 85,
		displayType: 'row',
		properties: {
			objectType: {
				width: '100%',
				type: 'html',
				title: '授权对象',
				widget: 'authObjView',
				required: true,
				rules: [
					{
						validator: (_: any, value: DrawerFormState['objectType']) => {
							const { type, orgList, userList } = value
							if (type == '1' && !orgList?.length) {
								throw new Error('请添加组织')
							} else if (type == '2' && !userList?.length) {
								throw new Error('请添加账号')
							}
							return true
						}
					}
				],
				props: {
					setAddTeamVisible,
					setAddUserVisible
				}
			},
			commodityName: {
				width: '100%',
				type: 'html',
				title: '授权商品',
				widget: 'authProductView',
				required: true,
				rules: [
					{
						validator: (_: any, value: DrawerFormState['commodityName']) => {
							// console.log(value)
							const { type, productList } = value

							if (type == '2' && !productList?.length) {
								throw new Error('请选择商品类目')
							}
							return true
						}
					}
				],
				props: {
					categoryList: []
				}
			}
		}
	}
	return schemaAuthFrom
}
// 搜索栏配置
export const schemaSearch: Schema = {
	type: 'object',
	column: 4,
	labelWidth: 80,
	displayType: 'row',
	properties: {
		objectType: {
			type: 'string',
			title: '授权类型',
			placeholder: '请选择授权类型',
			widget: 'select',
			props: {
				allowClear: true,
				options: []
			}
		},
		orgName: {
			type: 'string',
			title: '授权组织',
			placeholder: '请输入组织名称',
			max: 100,
			hidden: '{{ formData.objectType!=1 }}',
			props: {
				allowClear: true,
				onInput: (e: ChangeEvent<HTMLInputElement>) => {
					e.target.value = e.target.value.trim()
					return e
				}
			}
		},
		userName: {
			type: 'string',
			title: '授权账号',
			placeholder: '请输入授权账号',
			hidden: '{{ formData.objectType!=2 }}',
			max: 100,
			props: {
				allowClear: true,
				onInput: (e: ChangeEvent<HTMLInputElement>) => {
					e.target.value = e.target.value.trim()
					return e
				}
			}
		},
		commodityName: {
			type: 'string',
			title: '授权商品',
			placeholder: '请输入授权商品',
			max: 100,
			props: {
				allowClear: true,
				onInput: (e: ChangeEvent<HTMLInputElement>) => {
					e.target.value = e.target.value.trim()
					return e
				}
			}
		},
		createdByName: {
			type: 'string',
			title: '创建人',
			placeholder: '请输入创建人',
			max: 100,
			props: {
				allowClear: true,
				onInput: (e: ChangeEvent<HTMLInputElement>) => {
					e.target.value = e.target.value.trim()
					return e
				}
			}
		},
		updatedTime: {
			type: 'array',
			title: '更新时间',
			widget: 'dateRange'
		},
		search: {
			cellSpan: '{{(formData.objectType) ? 3 :  4}}',
			type: 'html',
			widget: 'searchBtnPage'
		}
	}
}
// 表格配置
export const tabColumns = ({
	seeDetail,
	editAuth,
	delAuth
}: {
	seeDetail: (e: productColumns) => void
	editAuth: (e: productColumns) => void
	delAuth: (e: productColumns) => void
}) => {
	let columns: ColumnsType<productColumns> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'key',
			fixed: 'left',
			render: (text: string, record: productColumns, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'operations',
			width: 160,
			fixed: 'left',
			render: (text: string, record: productColumns) => {
				return (
					<Space size={8}>
						<AuthWrapper permissionId="/auth-management/product-auth/detail">
							<Link onClick={() => seeDetail(record)}>查看</Link>
						</AuthWrapper>
						<AuthWrapper permissionId="/auth-management/product-auth/edit">
							<Link onClick={() => editAuth(record)}>编辑</Link>
						</AuthWrapper>
						<AuthWrapper permissionId="/auth-management/product-auth/delete">
							<Link type="danger" onClick={() => delAuth(record)}>
								删除
							</Link>
						</AuthWrapper>
					</Space>
				)
			}
		},
		{
			title: '授权对象',
			width: 100,
			dataIndex: 'objectType',
			render: (text: string, record: productColumns) => <div>{text ? text : '--'}</div>
		},
		{
			title: '授权组织',
			dataIndex: 'orgName',
			width: 220,
			ellipsis: { showTitle: true },
			render: text => {
				return (
					<Popover content={text} placement="topLeft">
						{text ?? '--'}
					</Popover>
				)
			}
		},
		{
			title: '授权账号',
			dataIndex: 'userName',
			width: 140,
			ellipsis: { showTitle: true },
			render: text => {
				return (
					<Popover content={text} placement="topLeft">
						{text ?? '--'}
					</Popover>
				)
			}
		},
		{
			title: '授权商品',
			dataIndex: 'commodityName',
			width: 240,
			ellipsis: { showTitle: true },
			render: text => {
				return (
					<Popover content={text} placement="topLeft">
						{text ?? '--'}
					</Popover>
				)
			}
		},
		{
			title: '创建人',
			dataIndex: 'createdByName',
			width: 150,
			ellipsis: { showTitle: true },
			render: text => {
				return (
					<Popover content={text} placement="topLeft">
						{text ?? '--'}
					</Popover>
				)
			}
		},
		{
			title: '更新人',
			dataIndex: 'updatedByName',
			width: 150,
			ellipsis: { showTitle: true },
			render: text => {
				return (
					<Popover content={text} placement="topLeft">
						{text ?? '--'}
					</Popover>
				)
			}
		},
		{
			title: '更新时间',
			dataIndex: 'updatedTime',
			sorter: (a: any, b: any) => {
				let aTime = +new Date(a.updatedTime)
				let bTime = +new Date(b.updatedTime)
				return aTime - bTime
			},
			width: 190,
			render: text => <div>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</div>
		}
	]
	return columns
}
