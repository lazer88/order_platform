import { Schema } from '@/components/form-render'
import { ChangeEvent } from '@shared/deps/react'
import { ColumnsType } from '@shared/deps/antd'
import { Button, Popover, Space, Typography, message } from '@shared/deps/antd'
import AuthWrapper from '@/components/auth-wrapper'
import OverLine from '@/components/overLine'
import { dayjs } from '@shared/deps'
import { isNumber } from 'lodash'
const { Text, Link } = Typography

export type columns = {
	id: number
	commodityRange?: string
	deliveryObjectType?: string
	responsiblePersonName?: string
	updatedByName?: string
	updatedTime?: string
}
export type customColumns = {
	id: number
	name?: string
}
export type productColumns = {
	id: number
	category?: string
	brand?: string
	model?: string
	code?: string
	unit?: string
}

export const schemaContarct: Schema = {
	type: 'object',
	column: 4,
	labelWidth: 80,
	displayType: 'row',
	properties: {
		objectType: {
			type: 'number',
			title: '投放对象',
			placeholder: '请选择投放对象',
			widget: 'select',
			props: {
				allowClear: true,
				options: []
			}
		},
		detailType: {
			type: 'number',
			title: '商品范围',
			placeholder: '请选择商品范围',
			widget: 'select',
			props: {
				allowClear: true,
				options: []
			}
		},
		responsible: {
			type: 'string',
			title: '负责人',
			placeholder: '请输入负责人',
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
			widget: 'dateRange',
			props: {
				allowClear: true
			}
		},
		customerTypeList: {
			title: '客户类型',
			type: 'array',
			widget: 'multiSelect',
			placeholder: '请选择客户类型',
			hidden: '{{ formData.objectType!=3 }}',
			props: {
				allowClear: true,
				options: []
			}
		},
		customerName: {
			type: 'string',
			title: '客户名称',
			placeholder: '请输入客户名称',
			max: 100,
			hidden: '{{ formData.objectType!=4 }}',
			props: {
				allowClear: true,
				onInput: (e: ChangeEvent<HTMLInputElement>) => {
					e.target.value = e.target.value.trim()
					return e
				}
			}
		},
		categoryPath: {
			type: 'string',
			title: '商品类目',
			placeholder: '请输入商品类目',
			max: 100,
			hidden: '{{ formData.detailType!=2 }}',
			props: {
				allowClear: true,
				onInput: (e: ChangeEvent<HTMLInputElement>) => {
					e.target.value = e.target.value.trim()
					return e
				}
			}
		},
		model: {
			type: 'string',
			title: '商品型号',
			placeholder: '请输入商品型号',
			max: 100,
			hidden: '{{ formData.detailType!=3 }}',
			props: {
				allowClear: true,
				onInput: (e: ChangeEvent<HTMLInputElement>) => {
					e.target.value = e.target.value.trim()
					return e
				}
			}
		},
		search: {
			cellSpan:
				'{{(formData.objectType&&formData.detailType) ? 2 : (formData.objectType||formData.detailType) ? 3: 4}}',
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
	seeDetail: (e: columns) => void
	editAuth: (e: columns) => void
	delAuth: (e: columns) => void
}) => {
	const columns: ColumnsType<columns> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'key',
			render: (text: string, record: columns, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'operations',
			width: 160,
			render: (text: string, record: columns) => {
				return (
					<Space size={8}>
						<AuthWrapper permissionId="/auth-management/launch-management/detail">
							<Link onClick={e => seeDetail(record)}>查看</Link>
						</AuthWrapper>
						<AuthWrapper permissionId="/auth-management/launch-management/edit">
							<Link onClick={e => editAuth(record)}>编辑</Link>
						</AuthWrapper>
						<AuthWrapper permissionId="/auth-management/launch-management/delete">
							<Link type="danger" onClick={e => delAuth(record)}>
								删除
							</Link>
						</AuthWrapper>
					</Space>
				)
			}
		},
		{
			title: '投放对象',
			width: 140,
			dataIndex: 'deliveryObjectType',
			ellipsis: { showTitle: true },
			render: text => {
				return (
					<Popover content={text} placement="topLeft">
						{text ?? '--'}
					</Popover>
				)
			}
			// render: (text: string, record: columns) => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '商品范围',
			dataIndex: 'commodityRange',
			width: 240,
			ellipsis: { showTitle: true },
			render: text => {
				return (
					<Popover content={text} placement="topLeft">
						{text ?? '--'}
					</Popover>
				)
			}
			// render: text => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '负责人',
			dataIndex: 'responsiblePersonName',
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
			title: '更新人',
			dataIndex: 'updatedByName',
			width: 150,
			render: (text: string) => <div>{text}</div>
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
			render: text => <div>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : ''}</div>
		}
	]
	return columns
}

// 客户明细表单
export const customTabColumns = ({
	state,
	outSideTabData,
	setOutSideTabData,
	selectOutItems,
	setSelectOutItems,
	selectedOutRowKeys,
	setSelectedOutRowKeys
}: any) => {
	console.log('state', state)

	const delItem = (record: productColumns) => {
		let data = JSON.parse(JSON.stringify(outSideTabData))
		let selItems = JSON.parse(JSON.stringify(selectOutItems))
		let selRowKeys = JSON.parse(JSON.stringify(selectedOutRowKeys))
		let key = data.findIndex((v: { id: number }) => v.id == record.id)
		let key2 = selItems.findIndex((v: { id: number }) => v.id == record.id)
		let key3 = selRowKeys.findIndex((v: number) => v == record.id)
		if (key === -1) return message.error('该项已被删除')
		data.splice(key, 1)
		setOutSideTabData(data)
		if (key2 > -1) {
			selItems.splice(key2, 1)
			setSelectOutItems(selItems)
		}
		if (key3 > -1) {
			selRowKeys.splice(key3, 1)
			setSelectedOutRowKeys(selRowKeys)
		}
	}
	let columns: ColumnsType<customColumns> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'key',
			render: (text: string, record: customColumns, index: number) => <>{index + 1}</>
		},
		state?.disabled
			? { width: 0 }
			: {
					title: '操作',
					dataIndex: 'operations',
					width: 200,
					render: (text: string, record: customColumns) => {
						return (
							<Space size="middle">
								<Link type="danger" onClick={() => delItem(record)}>
									删除
								</Link>
							</Space>
						)
					}
			  },
		{
			title: '客户名称',
			dataIndex: 'name',
			ellipsis: true
			// render: text => <OverLine overLine={1}>{text}</OverLine>
		}
	]
	return columns
}
// 商品范围明细表单
export const productTabColumns = ({
	state,
	outSideTabData,
	setOutSideTabData,
	selectOutItems,
	setSelectOutItems,
	selectedOutRowKeys,
	setSelectedOutRowKeys
}: any) => {
	const delItem = (record: productColumns) => {
		let data = JSON.parse(JSON.stringify(outSideTabData))
		let selItems = JSON.parse(JSON.stringify(selectOutItems))
		let selRowKeys = JSON.parse(JSON.stringify(selectedOutRowKeys))
		let key = data.findIndex((v: { id: number }) => v.id == record.id)
		let key2 = selItems.findIndex((v: { id: number }) => v.id == record.id)
		let key3 = selRowKeys.findIndex((v: number) => v == record.id)
		if (key === -1) return message.error('该项已被删除')
		data.splice(key, 1)
		setOutSideTabData(data)
		if (key2 > -1) {
			selItems.splice(key2, 1)
			setSelectOutItems(selItems)
		}
		if (key3 > -1) {
			selRowKeys.splice(key3, 1)
			setSelectedOutRowKeys(selRowKeys)
		}
	}
	let columns: ColumnsType<productColumns> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'key',
			render: (text: string, record: customColumns, index: number) => <>{index + 1}</>
		},
		state?.disabled
			? {
					width: 0
			  }
			: {
					title: '操作',
					dataIndex: 'operations',
					width: 90,
					render: (text: string, record: productColumns) => {
						return (
							<Space size="middle">
								<Link type="danger" onClick={() => delItem(record)}>
									删除
								</Link>
							</Space>
						)
					}
			  },
		{
			title: '类目',
			width: 220,
			dataIndex: 'category',
			ellipsis: true
			// render: text => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '品牌',
			dataIndex: 'brand',
			width: 100,
			ellipsis: true
			// render: text => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '型号',
			dataIndex: 'model',
			ellipsis: true
			// render: text => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '商品编码',
			dataIndex: 'code',
			width: 140,
			ellipsis: true
			// render: text => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '单位',
			dataIndex: 'unit',
			width: 80
		}
	]
	return columns
}
//  选择客户表搜索单配置
export const customSchema: Schema = {
	type: 'object',
	column: 2,
	labelWidth: 80,
	displayType: 'row',
	properties: {
		customName: {
			type: 'string',
			title: '客户名称',
			placeholder: '请输入客户名称',
			max: 100,
			props: {
				allowClear: true,
				onInput: (e: ChangeEvent<HTMLInputElement>) => {
					e.target.value = e.target.value.trim()
					return e
				}
			}
		},
		search: {
			width: '50%',
			type: 'html',
			widget: 'searchBtnPage'
		}
	}
}
// 选择客户表格配置
export const TabColumns: ColumnsType<customColumns> = [
	{
		width: 90,
		title: '序号',
		dataIndex: 'key',
		render: (text: string, record: customColumns, index: number) => <>{index + 1}</>
	},
	{
		title: '客户名称',
		dataIndex: 'name',
		ellipsis: true
		// render: text => <OverLine overLine={1}>{text}</OverLine>
	}
]

//商品表格
export const productTabColumns2: ColumnsType<productColumns> = [
	{
		width: 70,
		title: '序号',
		dataIndex: 'key',
		render: (text: string, record: customColumns, index: number) => <>{index + 1}</>
	},
	{
		title: '类目',
		dataIndex: 'category',
		width: 220,
		ellipsis: true
		// render: text => <OverLine overLine={1}>{text}</OverLine>
	},
	{
		title: '品牌',
		width: 110,
		dataIndex: 'brand',
		ellipsis: true
		// render: text => <OverLine overLine={1}>{text}</OverLine>
	},
	{
		title: '型号',
		dataIndex: 'model',
		ellipsis: true
		// render: text => <OverLine overLine={1}>{text}</OverLine>
	},
	{
		title: '商品编码',
		dataIndex: 'code',
		width: 110,
		ellipsis: true
		// render: text => <OverLine overLine={1}>{text}</OverLine>
	},
	{
		title: '单位',
		dataIndex: 'unit',
		width: 80
	}
]
// 商品列表搜索表单配置
export const productSchema = (categoryOptions: any[]) => {
	const schema: Schema = {
		type: 'object',
		column: 3,
		labelWidth: 80,
		displayType: 'row',
		properties: {
			brand: {
				type: 'string',
				title: '品牌',
				placeholder: '请输入品牌',
				max: 20,
				props: {
					allowClear: true,
					onInput: (e: ChangeEvent<HTMLInputElement>) => {
						e.target.value = e.target.value.trim()
						return e
					}
				}
			},
			model: {
				type: 'string',
				title: '型号',
				placeholder: '请输入型号',
				max: 100,
				props: {
					allowClear: true,
					onInput: (e: ChangeEvent<HTMLInputElement>) => {
						e.target.value = e.target.value.trim()
						return e
					}
				}
			},
			code: {
				type: 'string',
				title: '商品编码',
				placeholder: '请输入商品编码',
				max: 100,
				props: {
					allowClear: true,
					onInput: (e: ChangeEvent<HTMLInputElement>) => {
						e.target.value = e.target.value.trim()
						return e
					}
				}
			},
			category: {
				column: 1.5,
				type: 'array',
				title: '类目',
				placeholder: '请选择',
				widget: 'cascader',
				props: {
					multiple: true,
					showCheckedStrategy: 'SHOW_CHILD',
					options: categoryOptions,
					fieldNames: { label: 'name', value: 'id' },
					style: { width: '100%' }
				}
			},
			search: {
				column: 3,
				type: 'html',
				widget: 'searchBtnPage'
			}
		}
	}
	return schema
}

// 错误提示表格
type Tcommodity = {
	categoryNamePath?: string
	code?: string
	model?: string
	name?: string
}
export const categoryColumns = [
	{
		width: 70,
		title: '序号',
		dataIndex: 'key',
		render: (text: string, record: Tcommodity, index: number) => <>{index + 1}</>
	},
	{
		title: '类目',
		dataIndex: 'name',
		ellipsis: true
		// render: (text: string, record: Tcommodity, index: number) => <OverLine overLine={1}>{text}</OverLine>
	}
]
export const channelOutletsColumns = [
	{
		width: 70,
		title: '序号',
		dataIndex: 'key',
		render: (text: string, record: Tcommodity, index: number) => <>{index + 1}</>
	},
	{
		title: '客户名称',
		dataIndex: 'channelOutletsName',
		ellipsis: true
		// render: (text: string, record: Tcommodity, index: number) => <OverLine overLine={1}>{text}</OverLine>
	}
]
export const commodityColumns = [
	{
		width: 70,
		title: '序号',
		dataIndex: 'key',
		render: (text: string, record: Tcommodity, index: number) => <>{index + 1}</>
	},
	{
		title: '类目',
		dataIndex: 'categoryNamePath',
		ellipsis: true
		// render: (text: string, record: Tcommodity, index: number) => <OverLine overLine={1}>{text}</OverLine>
	},
	{
		title: '型号',
		dataIndex: 'model',
		ellipsis: true
		// render: (text: string, record: Tcommodity, index: number) => <OverLine overLine={1}>{text}</OverLine>
	},
	{
		title: '商品编码',
		dataIndex: 'code',
		ellipsis: true
		// render: (text: string, record: Tcommodity, index: number) => <OverLine overLine={1}>{text}</OverLine>
	}
]
