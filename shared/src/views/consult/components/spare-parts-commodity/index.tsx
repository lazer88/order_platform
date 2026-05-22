import {
	Button,
	Checkbox,
	Form,
	Input,
	InputNumber,
	Modal,
	Popconfirm,
	Select,
	Space,
	Table,
	Typography
} from '@shared/deps/antd'
import { FormInstance } from '@shared/deps/form-render'
import { PlusOutlined, DeleteOutlined, UpOutlined, DownOutlined, PlusCircleOutlined } from '@ant-design/icons'
import React, { useEffect, useState } from '@shared/deps/react'

import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { deepCopy } from '@/utils/common'
import {
	AllMaterialItem,
	CommodityItem,
	getInMaterialColumns,
	getOutMaterialColumns,
	waitMaterialColumns
} from './config'
import modeles from './index.module.scss'

interface Props {
	addons: {
		dataPath: string
	} & FormInstance
	path: string | (string | number)[]
	value?: CommodityItem[]
	id: string
	onChange?: (e: any) => void
	disabled?: boolean
	checkMaterial?: boolean
	hidden?: boolean
	allMaterialListProp: AllMaterialItem[]
}

export default function index(props: Props) {
	console.log('props', props)

	const { addons, value, disabled, allMaterialListProp, checkMaterial } = props
	const [hasMaterial, setHasMaterial] = useState<boolean>(false)
	const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([1])
	const [tabData, setTabData] = useState<CommodityItem[]>([])
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<any[]>([])
	const [allMaterialList, setAllMaterialList] = useState<AllMaterialItem[]>([])
	const [materialModal, setMaterialModal] = useSetState<{
		open: boolean
		title: string
		record?: CommodityItem
	}>({
		open: false,
		title: '待打包物料清单'
	})
	useEffect(() => {
		setAllMaterialList(
			allMaterialListProp?.map(item => ({
				...item,
				id: undefined,
				materialId: item.id || undefined,
				packQty: 0,
				availableQty: (item.quantity ?? 0) - (item.packQty ?? 0)
			}))
		)
		setHasMaterial(checkMaterial || false)
	}, [])
	useEffect(() => {
		if (value?.length) {
			setTabData(value)
			setExpandedRowKeys(value.map(item => item.key))
			// form.setFieldsValue(
			// 	value.reduce((acc: any, item) => {
			// 		acc[`model_${item.key}`] = item.commodityModel
			// 		acc[`code_${item.key}`] = item.code
			// 		acc[`unit_${item.key}`] = item.unit
			// 		acc[`qty_${item.key}`] = item.qty
			// 		return acc
			// 	}, {})
			// )
		}
	}, [value])

	const checkDuplicateModel = useMemoizedFn((commodityModel: string, currentKey: string): boolean => {
		return tabData?.some(item => item.key !== currentKey && item.commodityModel === commodityModel)
	})

	const del = useMemoizedFn((outRecord: CommodityItem) => {
		let newData = [...tabData]
		const keyIndex = newData.findIndex(val => val.key === outRecord.key)
		newData.splice(keyIndex, 1)
		newData = newData.map((v, index) => ({
			...v,
			key: (index + 1).toString(),
			materials:
				v.materials?.map((m: AllMaterialItem, mIndex: number) => ({
					...m,
					key: m.materialId?.toString() || ''
				})) ?? []
		}))
		setTabData(newData)
		const newExpandedKeys = expandedRowKeys
			.filter(k => k !== outRecord.key)
			.map((k: any, i: number) => (i >= keyIndex ? (i + 2).toString() : k))
		setExpandedRowKeys(newExpandedKeys)
		addons.setValueByPath(addons.dataPath, newData)
	})

	const addTable = useMemoizedFn(() => {
		const newKey = (tabData.length + 1).toString()
		const newRol: CommodityItem = {
			key: newKey,
			commodityModel: undefined,
			code: undefined,
			unit: undefined,
			qty: undefined,
			materials: []
		}
		const newData = [...tabData, newRol]

		setTabData(newData)

		// setExpandedRowKeys([...expandedRowKeys, newKey])
		addons.setValueByPath(addons.dataPath, newData)
	})

	const toggleExpand = useMemoizedFn((record: CommodityItem) => {
		const isExpanded = expandedRowKeys.includes(record.key)
		if (isExpanded) {
			setExpandedRowKeys(expandedRowKeys.filter(k => k !== record.key))
		} else {
			setExpandedRowKeys([...expandedRowKeys, record.key])
		}
	})

	const addMaterial = useMemoizedFn((list: AllMaterialItem[]) => {
		const newData = tabData.map(item => {
			if (item.key === materialModal.record?.key) {
				// const newMaterial: AllMaterialItem = {
				// 	key: `${commodity.key}_${item.materials.length + 1}`,
				// 	materialName: commodity.commodityModel,
				// 	materialCode: commodity.code,
				// 	hangingQty: 1
				// }

				return {
					...item,
					materials:
						list?.map(val => ({ ...val, hangingQty: val.hangingQty ?? 0, key: `${val.materialId}` })) || []
				}
			}
			return item
		})
		console.log(newData, materialModal)

		setTabData(newData)
		addons.setValueByPath(addons.dataPath, newData)
	})
	// 移出打包物料，
	const deleteMaterial = useMemoizedFn((outRecord: CommodityItem, index: number, record: AllMaterialItem) => {
		const newData = tabData.map(item => {
			if (item.key === outRecord.key) {
				const newMaterials = item.materials.filter((m, key: number) => index !== key)
				return { ...item, materials: newMaterials }
			}
			return item
		})
		setAllMaterialList(
			allMaterialList.map(item => {
				if (item.materialId == record.materialId) {
					return {
						...item,
						packQty: (item.packQty ?? 0) - (record.hangingQty ?? 0)
					}
				}
				return item
			})
		)
		setTabData(newData)
		addons.setValueByPath(addons.dataPath, newData)
	})

	// 更新 打包物料的数量
	const updateMaterial = useMemoizedFn((record: AllMaterialItem, index: number, idx: number) => {
		console.log('updateMaterial', record, index)
		let list = allMaterialList
		let total = 0
		let newData = tabData.map((item, index) => {
			if (index === idx) {
				item.materials.map(m => {
					if (m.key === record.key) {
						total += (record.hangingQty ?? 0) * (item?.qty ?? 0)
						m.hangingQty = record.hangingQty ?? 0
					}
				})
			} else {
				total += item.materials
					?.filter(m => m.materialId == record.materialId)
					?.reduce((acc, cur) => acc + (cur.hangingQty ?? 0) * (item?.qty ?? 0), 0)
			}
			return item
		})
		setTabData(newData)
		console.log(total)
		setAllMaterialList(
			list.map(item => {
				if (item.materialId === record.materialId) {
					return { ...item, packQty: total, availableQty: (item.quantity ?? 0) - (total ?? 0) }
				} else {
					return item
				}
			})
		)
	})
	// 确认选择打包物料,回填勾选物料
	const handleSubmit = useMemoizedFn(() => {
		setMaterialModal({ open: false })
		// addMaterial(materialModal.record)
		console.log(selectedRowKeys, selectedRows)
		addMaterial(selectedRows)
	})
	//打开待打包物料清单，获取所有的已下挂物料信息，回填勾选，更新可用数量
	const handleAddMaterial = useMemoizedFn((outRecord: CommodityItem) => {
		setMaterialModal({ open: true, record: outRecord })
		console.log(outRecord.materials, allMaterialList)
		setSelectedRowKeys(outRecord.materials?.map(item => item?.materialId?.toString() || '') ?? [])
		setSelectedRows(outRecord.materials)
	})
	const rowSelection = {
		selectedRowKeys: selectedRowKeys || [],
		onChange: (selectedRowKeys: React.Key[], selectedRows: AllMaterialItem[]) => {
			setSelectedRowKeys(selectedRowKeys)
			setSelectedRows(
				selectedRows?.map(item => {
					let { hangingQty } = materialModal.record?.materials?.find(
						val => val.materialId === item.materialId
					) ?? {
						hangingQty: 0
					}
					if (hangingQty) {
						item.hangingQty = hangingQty ?? 0
					}
					return item
				})
			)
		}
	}
	return (
		<div>
			<Space style={{ marginBottom: '16px' }}>
				<Button type="primary" icon={<PlusOutlined />} onClick={addTable} disabled={disabled}>
					新增产品型号
				</Button>
				<Checkbox checked={hasMaterial} onChange={() => setHasMaterial(!hasMaterial)}>
					下挂物料明细
				</Checkbox>
			</Space>
			{/* <Form form={form} component={false} onValuesChange={handleValueChange}> */}
			<Table
				className={modeles['commodity-table']}
				size="small"
				bordered
				dataSource={tabData}
				columns={getOutMaterialColumns({
					expandedRowKeys,
					del,
					hasMaterial,
					toggleExpand,
					checkDuplicateModel
				})}
				rowKey={r => r.key}
				pagination={false}
				expandable={
					hasMaterial
						? {
								expandedRowRender: (outRecord: CommodityItem, idx: number) => (
									<div className={modeles['material-table']}>
										<Table
											size="small"
											bordered
											dataSource={outRecord.materials}
											columns={getInMaterialColumns(
												updateMaterial,
												idx,
												outRecord,
												allMaterialList,
												deleteMaterial,
												tabData
											)}
											rowKey={r => r.key}
											pagination={false}
										/>
										<Button
											className={modeles['add-btn']}
											type="link"
											icon={<PlusCircleOutlined />}
											// onClick={() => addMaterial(record.key)}
											onClick={() => handleAddMaterial(outRecord)}
											disabled={disabled}
										>
											添加物料
										</Button>
									</div>
								),
								expandedRowKeys,
								onExpandedRowsChange: (keys: any) => {
									let openKeys = deepCopy(keys)
									setExpandedRowKeys(openKeys)
								},
								showExpandColumn: false
						  }
						: undefined
				}
			/>
			<Modal
				open={materialModal.open}
				title={materialModal.title}
				width={900}
				onCancel={() => setMaterialModal({ open: false })}
				onOk={() => handleSubmit()}
			>
				<Table
					rowSelection={{ type: 'checkbox', ...rowSelection }}
					dataSource={allMaterialList}
					columns={waitMaterialColumns}
					rowKey={r => r.materialId?.toString() || ''}
					pagination={false}
				></Table>
			</Modal>
		</div>
	)
}
