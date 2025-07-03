import { Divider, Modal, Select, Table } from '@shared/deps/antd'
import { FC, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { BaseSelectRef } from 'rc-select'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getCommodityCategoryTree } from '@/api/consult/order-fob'
import { ICategoryListItem } from '@/interface/consult-order'
import { deliverySelectProductColumns, deliverySelectProductKeys } from '../../config'
import HeaderForm from '@/components/header-form'

interface IProps {
	onChange?: any
	value?: any
	placeholder?: string
	treeData?: ICategoryListItem[]
    disabled?: boolean
	// ...
}

const ProductSelectTable: FC<IProps> = ({ onChange, value, placeholder = '请选择', treeData, disabled }) => {
	const selectRef = useRef<BaseSelectRef>(null)
	const [chooseModalData, setChooseModalData] = useSetState({
		visible: false
	})

	// const [cateTreeData, setTreeData] = useState<ICategoryListItem[]>([])
	const [tableData, setTableData] = useState<any[]>([])

	const [selectedRows, setSelectedRows] = useState<any>([])

	const [searchCategoryIds, setSearchCategoryIds] = useState<number[]>([])

	const [options, setOptions] = useState<any[]>([])

	// const getCategoryTree = useMemoizedFn(async () => {
	// 	const res = await getCommodityCategoryTree()
	// 	if (res.data) {
	// 		setTreeData(res.data)
	// 		const tableList = changeTreeToTableData(res.data)
	// 		setTableData(tableList)
	// 	}
	// })

	useEffect(() => {
		if (treeData) {
			const tableList = changeTreeToTableData(treeData)
			setTableData(tableList)
		}
	}, [treeData])

	const changeTreeToTableData = (treeData: ICategoryListItem[]) => {
		const tableList: any[] = []
		// {name: 'a', id: '1', children: [{name: 'b', id: '2', children: [{name: 'c', id: '3'}, {name: 'd', id: '4'}]}]}
		// 转换为[{a:a, b: b, c: c}, {a:a, b: b, c: d}]
		const deliverySelectProductKeys = deliverySelectProductColumns.map(item => item.dataIndex)
		const temperData: Record<string, ICategoryListItem> = {}
		const recursion = (data: ICategoryListItem[]) => {
			data.forEach(item => {
				temperData[item.level] = item
				if (item.children?.length && item.level < deliverySelectProductKeys.length) {
					recursion(item.children)
				} else {
					let tableData: Record<string, any> = {}
					deliverySelectProductKeys.forEach((key, idx) => {
						const i = temperData[idx + 1]
						tableData[key as string] = i?.name
						tableData[`${key}Id`] = i?.id
					})
					tableList.unshift(tableData)
				}
			})
		}
		recursion(treeData)

		return tableList
	}

	useEffect(() => {
		if (value) {
			// 回显
			setOptions([value])
		}
	}, [value])

	const handleFocus = useMemoizedFn(() => {
		selectRef.current?.blur()
		setChooseModalData({
			visible: true
		})
	})

	const handleCloseChooseModal = useMemoizedFn(() => {
		setChooseModalData({
			visible: false
		})
		setSearchCategoryIds([])
		setSelectedRows([])
	})

	const handleSelectModalGoods = useMemoizedFn((data: any) => {
		const value = {
			label: deliverySelectProductKeys.map(i => data[i as string]).join('/'),
			value: data['productSeriesId']
		}
		setOptions([value])
		onChange?.(value)
		handleCloseChooseModal()
	})

	const filterTableList = useMemo(() => {
		if (searchCategoryIds.length) {
			const map: Record<string, boolean> = {}
			searchCategoryIds.forEach((i, idx) => {
				map[i] = true
			})
			return tableData.filter(item => map[item.productSeriesId])
		}
		return tableData
	}, [tableData, searchCategoryIds])

	return (
		<>
			<Select
                disabled={disabled}
				ref={selectRef}
				value={value}
				placeholder={placeholder}
				labelInValue
				open={false}
				showSearch
				options={options}
				notFoundContent={null}
				onChange={onChange}
				onFocus={handleFocus}
			/>
			<Modal
				title="产品选择"
				open={chooseModalData.visible}
				onCancel={handleCloseChooseModal}
				width={1200}
				okButtonProps={{
					disabled: !selectedRows.length
				}}
				destroyOnHidden
				onOk={() => handleSelectModalGoods(selectedRows[0])}
			>
				<HeaderForm
					schema={{
						categoryIds: {
							title: '产品系列',
							widget: 'cascader',
							type: 'array',
							placeholder: '请选择产品系列',
							props: {
								multiple: true,
								maxTagCount: 'responsive',
								options: treeData,
								fieldNames: {
									label: 'name',
									value: 'id',
									children: 'children'
								},

								showCheckedStrategy: 'SHOW_CHILD',
								displayRender: (label: string[]) => label.join('/')
							}
						}
					}}
					submit={(e: any) => {
						console.log('category', e)
						const categoryIds = e.categoryIds?.map((i: any) => {
							return i[i.length - 1]
						})
						setSearchCategoryIds(categoryIds ?? [])
					}}
					showReset={true}
					reset={() => setSearchCategoryIds([])}
				/>
				<div>
					<Divider />
				</div>
				<Table
					rowSelection={{
						type: 'radio',
						onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
							setSelectedRows(selectedRows)
						}
					}}
					rowKey="productSeriesId"
					columns={deliverySelectProductColumns}
					dataSource={filterTableList}
				/>
			</Modal>
		</>
	)
}

export default ProductSelectTable
