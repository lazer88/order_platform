import { Schema } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
import { ColumnsType } from '@shared/deps/antd'
import { ChangeEvent, ReactChild, ReactFragment, ReactPortal } from '@shared/deps/react'
import { Columns } from './interface'
import { Popover, Space, Typography } from '@shared/deps/antd'
import _ from '@shared/deps/lodash'
import Template from '@/components/template'
import dayjs from '@shared/deps/dayjs'
import AuthWrapper from '@/components/auth-wrapper'
import { STRUCTURE, getDictInfo } from '@/utils/dict.handler'
import { PARTICIPATIONMODEMAP } from '@/views/consult/consult-order/futures/config'
import { FormDatasColumns } from '@/views/auth-management/common-components/form-detail'
import modules from './style.module.scss'
const { Text, Link } = Typography

const dict = await getDictInfo('consult_type,channel_company_type', false, STRUCTURE.OBJECT_MAP)

console.log('consult_type', dict)

const getSearchSchema = (treeData: any) => {
	const schema: Schema = {
		type: 'object',
		colon: false,
		labelCol: 6,
		fieldCol: 18,
		column: 4,
		displayType: 'row',
		properties: {
			consultType: {
				type: 'string',
				title: '咨询类型',
				placeholder: '请选择',
				widget: 'select',
				props: {
					allowClear: true,
					options: dict?.map?.consult_type ?? []
				}
			},
			categoryIdList: {
				title: '产品系列',
				widget: 'cascader',
				type: 'array',
				placeholder: '请选择',
				props: {
					multiple: true,
					showSearch: true,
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
				span: 12,
				fieldCol: 24
			}
		}
	}
	return schema
}

const getFormSchema = (treeData: any, orgTreeData: any) => {
	console.log(orgTreeData)

	const schema: Schema = {
		type: 'object',
		colon: false,
		labelCol: 7,
		fieldCol: 18,
		column: 1,
		displayType: 'row',
		properties: {
			consultType: {
				type: 'string',
				title: '咨询单二级分类',
				placeholder: '请选择',
				widget: 'select',
				rules: [{ required: true, message: '请选择' }],
				props: {
					allowClear: true,
					options: dict?.map?.consult_type ?? []
				}
			},
			projectParticipationMode: {
				type: 'string',
				title: '关联项目总部参与方式',
				placeholder: '请选择',
				widget: 'select',
				rules: [{ required: true, message: '请选择' }],
				props: {
					allowClear: true,
					options: Object.values(PARTICIPATIONMODEMAP)
				}
			},
			opptyChannelOutletsType: {
				type: 'string',
				title: '关联商机所属渠道类型',
				placeholder: '请选择',
				widget: 'select',
				rules: [{ required: true, message: '请选择' }],
				props: {
					allowClear: true,
					options: dict?.map?.channel_company_type ?? []
				}
			},
			categoryIdList: {
				title: '产品系列',
				widget: 'cascader',
				type: 'array',
				placeholder: '请选择',
				rules: [{ required: true, message: '请选择' }],
				props: {
					multiple: true,
					showSearch: true,
					options: treeData,
					fieldNames: {
						label: 'name',
						value: 'key',
						children: 'children'
					},
					showCheckedStrategy: 'SHOW_CHILD',
					maxTagCount: 'responsive',
					displayRender: (label: string[]) => label.join('/')
				}
			},
			orgIdList: {
				title: '选择答复组织',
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
			align: 'center',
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
						<AuthWrapper permissionId="/system/consult-send-rule/see">
							<Link onClick={e => seeDetail(record)}>查看</Link>
						</AuthWrapper>
						<AuthWrapper permissionId="/system/consult-send-rule/edit">
							<Link onClick={e => editAuth(record)}>编辑</Link>
						</AuthWrapper>
						<AuthWrapper permissionId="/system/consult-send-rule/del">
							<Link type="danger" onClick={e => delItem(record)}>
								删除
							</Link>
						</AuthWrapper>
					</Space>
				)
			}
		},
		{
			title: '咨询单类型',
			dataIndex: 'consultType',
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{dict?.consult_type[value]}
					</Popover>
				)
			}
		},
		{
			title: '产品系列',
			dataIndex: 'categoryNameList',
			ellipsis: { showTitle: true },
			render: (value, record) => {
				return value?.length ? (
					<Popover content={value.join('，')} placement="topLeft">
						{value.join('，')}
					</Popover>
				) : (
					'/'
				)
			}
		},
		{
			title: '更新人',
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
const detailColumns: FormDatasColumns = [
	{
		value: 'consultType',
		label: '咨询单二级分类:',
		span: 24,
		render: value => dict?.consult_type[value]
	},
	{
		value: 'projectParticipationMode',
		label: '关联项目总部参与方式:',
		span: 24,
		render: value => (value ? PARTICIPATIONMODEMAP[value].label : '')
	},
	{
		value: 'opptyChannelOutletsType',
		label: '关联商机所属渠道类型:',
		span: 24,
		render: value => dict?.channel_company_type[value]
	},
	{
		value: 'categoryNameList',
		label: '选择系列:',
		span: 24,
		render: value => {
			return (
				<div>
					{value?.map((v: string, index: number) => (
						<div key={index} className={modules['item-box']}>
							{v}
						</div>
					))}
				</div>
			)
		}
	},
	{
		value: 'orgNameList',
		label: '选择答复组织:',
		span: 24,
		render: value => {
			return (
				<div>
					{value?.map((v: string, index: number) => (
						<div key={index} className={modules['item-box']}>
							{v}
						</div>
					))}
				</div>
			)
		}
	}
]
export { getSearchSchema, pagination, getColumns, getFormSchema, detailColumns }
