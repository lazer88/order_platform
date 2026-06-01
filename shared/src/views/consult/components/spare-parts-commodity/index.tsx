import {
	Button,
	Checkbox,
	CheckboxChangeEvent,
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
	// checkMaterial?: boolean
	hidden?: boolean
	allMaterialListProp: AllMaterialItem[]
}

export default function index(props: Props) {
	console.log('props', props)

	const { addons, value, disabled, allMaterialListProp } = props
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
		console.log('value变化', value)
		let checkMaterial = false
		// 初始化物料清单， 如果是编辑回填，需要更新allMaterialList中的可用数量和当前打包数量
		setAllMaterialList(
			allMaterialListProp?.map(item => {
				let packQty = 0
				value?.map(val => {
					if (val.hasMaterial) {
						checkMaterial = true
					}
					if (val.materials?.some(m => m.consultOrderDeliveryMaterialId === item.id)) {
						packQty +=
							(val.materials?.find(m => m.consultOrderDeliveryMaterialId === item.id)?.hangingQty || 0) *
							(val.qty || 0)
					}
				})
				return {
					...item,
					id: undefined,
					consultOrderDeliveryMaterialId: item.id || undefined,
					packQty: packQty,
					availableQty: (item.quantity ?? 0) - (packQty ?? 0)
				}
			})
		)
		setHasMaterial(checkMaterial )
	}, [value])

	console.log('allMaterialList', allMaterialList)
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
					key: m.consultOrderDeliveryMaterialId?.toString() || ''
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
			hasMaterial: hasMaterial,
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
		console.log('list', list)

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
						list?.map(val => ({
							...val,
							hangingQty: val.hangingQty ?? 0,
							id: val?.id,
							key: `${val.consultOrderDeliveryMaterialId}`
						})) || []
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
				if (item.consultOrderDeliveryMaterialId == record.consultOrderDeliveryMaterialId) {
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
		let newData = tabData.map((item, index) => {
			if (index === idx) {
				item.materials.map(m => {
					if (m.key === record.key) {
						m.hangingQty = record.hangingQty ?? 0
					}
				})
			}
			return item
		})
		setTabData(newData)
		// setAllMaterialList(
		// 	list.map(item => {
		// 		if (item.consultOrderDeliveryMaterialId === record.consultOrderDeliveryMaterialId) {
		// 			return { ...item, packQty: total, availableQty: (item.quantity ?? 0) - (total ?? 0) }
		// 		} else {
		// 			return item
		// 		}
		// 	})
		// )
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
		setSelectedRowKeys(
			outRecord.materials?.map(item => item?.consultOrderDeliveryMaterialId?.toString() || '') ?? []
		)
		setSelectedRows(outRecord.materials)
	})
	const rowSelection = {
		selectedRowKeys: selectedRowKeys || [],
		onChange: (selectedRowKeys: React.Key[], selectedRows: AllMaterialItem[]) => {
			console.log('selectedRows', selectedRows)

			setSelectedRowKeys(selectedRowKeys)
			setSelectedRows(
				selectedRows?.map(item => {
					let { hangingQty, id } = materialModal.record?.materials?.find(
						val => val.consultOrderDeliveryMaterialId === item.consultOrderDeliveryMaterialId
					) ?? {
						hangingQty: 0
					}
					if (hangingQty) {
						item.hangingQty = hangingQty ?? 0
					}
					item.id = id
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
				<Checkbox
					checked={hasMaterial}
					// value={hasMaterial}
					onChange={(e: CheckboxChangeEvent) => {
						console.log(hasMaterial);
						
						// setHasMaterial(e.target.checked)
						console.log(addons)
						addons.setValueByPath(addons.dataPath, tabData.map(item => ({ ...item, hasMaterial:e.target.checked })))
					}}
				>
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
					rowKey={r => r.consultOrderDeliveryMaterialId?.toString() || ''}
					pagination={false}
				></Table>
			</Modal>
		</div>
	)
}
