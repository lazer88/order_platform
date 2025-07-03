import {
	Button,
	Cascader,
	Checkbox,
	Form,
	Modal,
	PaginationProps,
	Radio,
	RadioChangeEvent,
	Space,
	Table,
	TreeSelect,
	message
} from '@shared/deps/antd'
import { FormInstance, WidgetProps } from '@shared/deps/form-render'
import { ExclamationCircleOutlined, CloseOutlined } from '@ant-design/icons'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import {
	customSchema,
	customTabColumns,
	productColumns,
	productSchema,
	productTabColumns,
	productTabColumns2
} from '../config'
import FormRender from '@/components/form-render'
import { FilterByName, getDictInfo } from '@/utils'
import { useSetState } from '@shared/deps/ahooks'
import { DefaultOptionType } from 'antd/lib/select'
import ScrollBar from 'react-custom-scrollbars'
import modules from './commont.module.scss'
import themeConfigToken from '@/const/theme-config-token'
import { getAuthorizationCategoryTree, getProductList, getProductTree } from '@/api/auth-management'
import { useLocation } from 'react-router-dom'

interface Option {
	value: string | number
	label: string
	children?: Option[]
	disableCheckbox?: boolean
}
interface IPageOption {
	search: {
		brand?: string
		model?: string
		code?: string
		category?: number[][]
	}
	size: number
	page: number
	total: number
	loading: boolean
}
interface Option {
	value: string | number
	label: string
	children?: Option[]
	disableCheckbox?: boolean
	disabled?: boolean
}

export default function index(props: WidgetProps) {
	const [outSideTabData, setOutSideTabData] = useState<any[]>([])
	const { state }: any = useLocation()

	const onChange = (e: RadioChangeEvent) => {
		props.addons.setValueByPath(props.addons.dataPath, {
			...props.value,
			type: e.target.value
		})
		props?.addons.removeErrorField(props.addons.dataPath)
	}
	console.log(props)
	const categoryChange = (arr: any[]) => {
		console.log(arr)

		props.addons.setValueByPath(props.addons.dataPath, {
			...props.value,
			categoryList: arr
		})
		props?.addons.removeErrorField(props.addons.dataPath)
	}

	/**********商品选择内容**********/
	const [selectionType, setSelectionType] = useState<'checkbox' | 'radio'>('checkbox')
	const [open, setOpen] = useState(false)
	const formRef = useRef<FormInstance>(null)
	const [selectedInRowKeys, setSelectedInRowKeys] = useState<number[]>([])
	const [selectInItems, setSelectInItems] = useState<productColumns[]>([])
	const [selectedOutRowKeys, setSelectedOutRowKeys] = useState<number[]>([])
	const [selectOutItems, setSelectOutItems] = useState<productColumns[]>([])
	const [tableData, setTableData] = useState<productColumns[]>([{ id: 1, unit: 'tao1' }])
	const [categoryOptions, setCategoryOptions] = useState<Option[]>([])
	const [pageOption, setPageOption] = useSetState<IPageOption>({
		search: {
			brand: '',
			model: '',
			code: '',
			category: []
		},
		size: 10,
		page: 1,
		total: 0,
		loading: false
	})
	const searchBtnPage = () => {
		return (
			<div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button
					type="primary"
					htmlType="submit"
					loading={pageOption.loading}
					style={{ marginLeft: 16 }}
					onClick={onSearch}
				>
					查询
				</Button>
			</div>
		)
	}
	const rowSelection = {
		// selectedRowKeys: open ? selectedInRowKeys : selectedOutRowKeys,
		onSelect: (record: productColumns, selected: Boolean, selectedRows: productColumns[]) => {
			// console.log('单个变化', record, selected, selectedRows)
			let keys = open ? selectedInRowKeys : selectedOutRowKeys
			let Items = open ? selectInItems : selectOutItems
			if (selected) {
				keys.push(record.id)
				Items.push(record)
			} else {
				let key = keys.findIndex(v => v == record.id)
				keys.splice(key, 1)
				Items.splice(key, 1)
			}
			Items = FilterByName(Items, 'id')
			if (open) {
				setSelectInItems(Items)
				setSelectedInRowKeys([...new Set(keys)])
			} else {
				setSelectOutItems(Items)
				setSelectedOutRowKeys([...new Set(keys)])
			}
		},
		onSelectAll: (selected: Boolean, selectedRows: productColumns[], changeRows: productColumns[]) => {
			// console.log('全选变化', selected, selectedRows, changeRows)
			let keys = open ? selectedInRowKeys : selectedOutRowKeys
			let Items = open ? selectInItems : selectOutItems

			if (selected) {
				let ids: number[] = []
				changeRows.map(v => {
					ids.push(v.id)
				})
				Items.push(...changeRows)
				keys.push(...ids)
			} else {
				let ids: number[] = []
				changeRows.map(v => ids.push(v.id))

				ids.map(v => {
					let i = keys.findIndex((val: number) => val === v)
					let i2 = Items.findIndex((val: any) => val.id === v)
					if (i > -1) {
						keys.splice(i, 1)
					}
					if (i2 > -1) {
						Items.splice(i2, 1)
					}
				})
			}

			Items = FilterByName(Items, 'id')
			if (open) {
				setSelectInItems(Items)
				setSelectedInRowKeys([...new Set(keys)])
			} else {
				setSelectOutItems(Items)
				setSelectedOutRowKeys([...new Set(keys)])
			}
		}
	}
	const onReset = () => {
		formRef.current?.resetFields()
		setSelectInItems([])
		setSelectedInRowKeys([])
		setPageOption({
			search: {
				brand: '',
				model: '',
				code: '',
				category: []
			},
			loading: false,
			size: 10,
			page: 1
		})
	}

	const onSearch = async () => {
		setSelectInItems([])
		setSelectedInRowKeys([])
		try {
			const search = (await formRef.current?.validateFields()) as unknown as {}
			console.log(search)
			setPageOption({
				search: {
					...search
				},
				page: 1
			})
		} catch {}
	}
	// 分页变化监听
	const onPaginationChange: PaginationProps['onChange'] = async (current, size) => {
		setPageOption({
			page: current,
			size
		})
	}
	useEffect(() => {
		if (open) {
			getCustomList()
		}
	}, [pageOption.size, pageOption.page, pageOption.search, open])

	//给表单回填选择的客户数据
	useEffect(() => {
		if (open) return
		props.addons.setValueByPath(props.addons.dataPath, {
			...props.value,
			productList: outSideTabData
		})
		// console.log('清除错误显示', selectOutItems)

		props?.addons.removeErrorField(props.addons.dataPath)
	}, [open, outSideTabData])

	useEffect(() => {
		getProductCategory()
	}, [])
	useEffect(() => {
		console.log('state',state,'outSideTabData',outSideTabData);
		
		if ((state?.type == 2 || state?.type == 3) && props?.value?.productList?.length && !outSideTabData.length) {
			console.log(props?.value)

			setOutSideTabData(
				props.value?.productList?.map((v: { category: any; categoryPath: any }) => {
					v.category = v.categoryPath || v.category
					return v
				})
			)
			// setSelectOutItems(props.value?.productList)
			// setSelectedOutRowKeys(props.value?.productList.map((v: { id: any }) => v.id))
		}
	}, [state, props.value])
	const getProductCategory = async () => {
		let res = await getAuthorizationCategoryTree()
		console.log(res)

		const fixData = (data: any[]) => {
			return data.map(item => {
				// item.disabled = item.disable
				if (item.children) {
					fixData(item.children)
				}
				return item
			})
		}
		console.log(fixData(res.data))
		setCategoryOptions(fixData(res.data))
	}

	const getCustomList = async () => {
		console.log('获取客户列表', pageOption)
		let { search } = pageOption
		console.log('search?.category', search?.category)

		setPageOption({ loading: true })
		try {
			let res: any = await getProductList({
				brand: search.brand,
				categoryIdList: search?.category
					? search?.category?.map(v => {
							return v[v.length - 1]
					  })
					: undefined,
				code: search.code,
				model: search?.model,
				page: pageOption.page,
				size: pageOption.size
			})
			console.log(res)
			if (res.code === '00000') {
				setTableData(res.data.records)
				setPageOption({ loading: false, total: res.data.total })
			}
		} catch (error) {
			setPageOption({ loading: false })
		}
	}
	// 批量删除
	const batchDel = () => {
		setOutSideTabData(outSideTabData.filter(item => !selectedOutRowKeys.includes(item.id)))
		setSelectOutItems([])
		setSelectedOutRowKeys([])
	}
	const onOk = () => {
		console.log('6333', selectInItems)
		if (!selectInItems.length) return message.error('请选择商品')
		setOutSideTabData([...selectInItems, ...outSideTabData])
		setSelectInItems([])
		setSelectedInRowKeys([])
		setOpen(false)
	}

	return (
		<div>
			<Radio.Group
				onChange={onChange}
				value={props.value?.type}
				style={{ marginBottom: '20px' }}
				disabled={state?.disabled}
			>
				{props?.detailTypeList?.map((item: { value: string; label: string }) => (
					<Radio value={item.value} style={{ lineHeight: '32px' }} key={item.value}>
						{item.label}
					</Radio>
				))}
			</Radio.Group>
			<div>
				{props.value?.type === '2' ? (
					<div>
						<p
							style={{
								height: '25px',
								lineHeight: '25px',
								color: '#FF0000',
								backgroundColor: '#FFE0E0',
								padding: '0 10px',
								fontSize: '12px',
								width: '720px'
							}}
						>
							<ExclamationCircleOutlined style={{ marginRight: '5px' }} />
							按商品类目，商品范围将跟随【商品管理】对应类目下“已启用”商品变动
						</p>
						{state?.type == 3 ? (
							<div className={modules.categoryBox}>
								{props?.categoryList?.map((item: { pathName: string }, index: number) => {
									return (
										<div key={index} className={modules.categoryItem}>
											{item.pathName}
										</div>
									)
								})}
							</div>
						) : (
							<div>
								{/* <Cascader
									style={{ width: '517px' }}
									options={categoryOptions}
									disabled={state?.disabled}
									displayRender={(label, selectedOptions) => {
										console.log(label, selectedOptions)
										return label.join('/')
									}}
									changeOnSelect
									onChange={categoryChange}
									fieldNames={{ label: 'name', value: 'id' }}
									value={props?.value?.categoryList}
									multiple
									maxTagCount="responsive"
								/> */}
								<TreeSelect
									disabled={state?.disabled}
									showSearch
									style={{ width: '517px' }}
									treeNodeFilterProp="name"
									value={props?.value?.categoryList}
									fieldNames={{ label: 'name', value: 'id' }}
									dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
									showCheckedStrategy={'SHOW_ALL'}
									allowClear
									multiple
									maxTagCount="responsive"
									onChange={categoryChange}
									treeData={categoryOptions}
								/>
							</div>
						)}
					</div>
				) : (
					<div>
						<div
							style={{
								display: state?.disabled ? 'none' : 'flex',
								justifyContent: 'space-between',
								alignItems: 'center'
							}}
						>
							<Space size={16} style={{ marginBottom: '16px' }}>
								<Button type="primary" onClick={() => setOpen(true)} disabled={state?.disabled}>
									选择商品
								</Button>
								{selectOutItems.length ? (
									<Button ghost danger onClick={batchDel} disabled={state?.disabled}>
										批量删除
									</Button>
								) : (
									<></>
								)}
							</Space>
							<div
								style={{
									lineHeight: '32px',
									textAlign: 'right',
									fontSize: 13
								}}
							>
								已选择 <span style={{ color: '#5790FF' }}>{selectOutItems.length} </span>项
							</div>
						</div>
						<Form disabled={state?.type == 3}>
							<Table
								style={{ width: '1000px' }}
								rowSelection={
									state?.type != 3
										? {
												type: selectionType,
												selectedRowKeys: selectedOutRowKeys,
												getCheckboxProps: (record: productColumns) => ({
													disabled: state?.type == 3
												}),
												...rowSelection
										  }
										: undefined
								}
								rowKey={record => record.id}
								columns={productTabColumns({
									state: state,
									outSideTabData,
									setOutSideTabData,
									selectOutItems,
									setSelectOutItems,
									selectedOutRowKeys,
									setSelectedOutRowKeys
								})}
								dataSource={outSideTabData}
							></Table>
						</Form>
					</div>
				)}
			</div>
			<Modal
				title={'选择商品'}
				open={open}
				width={1000}
				onCancel={() => {
					setOpen(false)
					onReset()
				}}
				bodyStyle={{ maxHeight: 'calc(100vh - 200px)' }}
				footer={
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
						<div
							style={{
								lineHeight: '32px',
								textAlign: 'right',
								fontSize: 13
							}}
						>
							已选择 <span style={{ color: themeConfigToken.colorPrimary }}>{selectInItems.length} </span>
							项
						</div>
						<Space>
							<Button
								onClick={() => {
									setOpen(false)
									onReset()
								}}
							>
								取消
							</Button>
							<Button type="primary" onClick={onOk}>
								确定
							</Button>
						</Space>
					</div>
				}
			>
				<div className={modules['choose_product-modal']}>
					<FormRender
						ref={formRef}
						schema={productSchema(categoryOptions)}
						widgets={{ searchBtnPage }}
					></FormRender>

					<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 417px)' }}>
						<Table
							rowSelection={{
								type: selectionType,
								selectedRowKeys: selectedInRowKeys,
								getCheckboxProps: (record: productColumns) => ({
									disabled: outSideTabData.findIndex(v => v.id === record.id) > -1
								}),
								...rowSelection
							}}
							columns={productTabColumns2}
							rowKey={record => record.id}
							dataSource={tableData}
							loading={pageOption.loading}
							className="product-table"
							pagination={{
								showQuickJumper: true,
								showSizeChanger: true,
								pageSize: pageOption.size,
								current: pageOption.page,
								total: pageOption.total,
								showTotal: () => `共 ${pageOption.total} 条记录`,
								pageSizeOptions: [10, 20, 30, 50, 100],
								onChange: onPaginationChange
							}}
						></Table>
					</ScrollBar>
				</div>
			</Modal>
		</div>
	)
}
