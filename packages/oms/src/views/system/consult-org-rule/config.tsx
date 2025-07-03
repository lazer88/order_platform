import { Schema } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
import { ColumnsType } from 'antd/es/table'
import { ChangeEvent, ReactChild, ReactFragment, ReactPortal } from '@shared/deps/react'
import { Columns } from './interface'
import { DictHandler, getDictInfo } from '@/utils'
import { Popover, Space, Typography } from '@shared/deps/antd'
import { isNumber } from 'import { _ as lodash } from '@shared/deps'
import Template from '@/components/template'
import { dayjs } from '@shared/deps'
import AuthWrapper from '@/components/auth-wrapper'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { FormDatasColumns } from '@/views/auth-management/common-components/form-detail'
import modules from './style.module.scss'
const { Text, Link } = Typography

const dict = await getDictInfo('consult_type,channel_company_type', false, ObjectMapStructure)

const getSchema = (treeData: any) => {
	const schema: Schema = {
		type: 'object',
		colon: false,
		labelCol: 6,
		fieldCol: 18,
		column: 4,
		displayType: 'row',
		properties: {
			categoryIdList: {
				title: '产品系列',
				widget: 'cascader',
				type: 'array',
				placeholder: '请选择',
				props: {
					multiple: true,
					options: treeData,
					fieldNames: {
						label: 'name',
						value: 'key',
						children: 'children'
					},
					style: { width: '100%' },
					showCheckedStrategy: 'SHOW_CHILD',
					maxTagCount: 'responsive',
					displayRender: (label: string[]) => label.join('/')
				}
			},
			searchBtn: {
				type: 'html',
				widget: 'searchBtnPage',
				span: 18,
				fieldCol: 24
			}
		}
	}
	return schema
}

const pagination = { page: 1, size: 10 }

const getColumns = ({
	seeDetail,
	editAuth,
	delItem
}: {
	seeDetail: (e: Columns) => void
	editAuth: (e: Columns) => void
	delItem: (e: Columns) => void
}) => {
	const columns: ColumnsType<Columns> = [
		{
			width: 70,
			title: '序号',
			align:'center',
			dataIndex: 'index',
			render: (value, record, index) => {
				return index + 1
			}
		},
		{
			title: '操作',
			width: 180,
			render: (text: string, record: Columns) => {
				return (
					<Space size={8}>
						<AuthWrapper permissionId="/system/consult-org-rule/see">
							<Link onClick={e => seeDetail(record)}>查看</Link>
						</AuthWrapper>
						<AuthWrapper permissionId="/system/consult-org-rule/edit">
							<Link onClick={e => editAuth(record)}>编辑</Link>
						</AuthWrapper>
						<AuthWrapper permissionId="/system/consult-org-rule/del">
							<Link type="danger" onClick={e => delItem(record)}>
								删除
							</Link>
						</AuthWrapper>
					</Space>
				)
			}
		},
		{
			title: '产品系列',
			dataIndex: 'categoryNameList',
			ellipsis: { showTitle: true },
			render: (value, record) => {
				return value?.length ? (
					<Popover content={value?.join('，')} placement="topLeft">
						{value?.join('，')}
					</Popover>
				) : (
					'/'
				)
			}
		},
		{
			title: '更新人',
			width: 160,
			dataIndex: 'updatedByName',
			render: text => text ?? '--'
		},
		{
			title: '更新时间',
			dataIndex: 'updatedTime',
			width: 180,
			sorter: (a, b) => a.updatedTime! - b.updatedTime!,
			render: text => {
				return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '创建人',
			width: 160,
			dataIndex: 'createdByName',
			render: text => text ?? '--'

		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			width: 180,
			sorter: (a, b) => a.createdTime! - b.createdTime!,
			render: text => {
				return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		}
	]
	return columns
}
const getFormSchema = (treeData: any, orgTreeData: any) => {
	const schema: Schema = {
		type: 'object',
		colon: false,
		labelCol: 6,
		fieldCol: 18,
		column: 1,
		displayType: 'row',
		properties: {
			categoryIdList: {
				title: '产品系列',
				widget: 'cascader',
				type: 'array',
				placeholder: '请选择',
				rules: [{ required: true, message: '请选择' }],
				props: {
					multiple: true,
					options: treeData,
					fieldNames: {
						label: 'name',
						value: 'key',
						children: 'children'
					},
					style: { width: '100%' },
					showCheckedStrategy: 'SHOW_CHILD',
					maxTagCount: 'responsive',
					displayRender: (label: string[]) => label.join('/')
				}
			},
			orgIdList: {
				title: '选择匹配组织',
				widget: 'treeSelect',
				type: 'array',
				placeholder: '请选择',
				rules: [{ required: true, message: '请选择' }],
				props: {
					allowClear: true,
					showSearch: true,
					treeCheckable: true,
					popupMatchSelectWidth: 360,
					// maxTagCount:'responsive',
					showCheckedStrategy: 'SHOW_ALL',
					// treeCheckStrictly: true,
					treeData: orgTreeData,
					treeNodeFilterProp: 'label',
					fieldNames: {
						label: 'label',
						value: 'id',
						children: 'children'
					}
				}
			}
		}
	}
	return schema
}
const detailColumns: FormDatasColumns = [
	{
		value: 'categoryVO',
		label: '选择系列:',
		span: 24,
		render: value => {
			return (
				<div>
					{value?.map((v: { categoryName: string }, index: number) => (
						<div key={index} className={modules['item-box']}>
							{v?.categoryName}
						</div>
					))}
				</div>
			)
		}
	},
	{
		value: 'orgVO',
		label: '选择答复组织:',
		span: 24,
		render: value => {
			return (
				<div>
					{value?.map((v: { orgName: string }, index: number) => (
						<div key={index} className={modules['item-box']}>
							{v.orgName}
						</div>
					))}
				</div>
			)
		}
	}
]
export { getSchema, pagination, getColumns, getFormSchema, detailColumns }
