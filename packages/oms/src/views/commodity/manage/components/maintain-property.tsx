import React, { useEffect, useState } from '@shared/deps/react'
import { Form, Input, Select, Spin } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import { getAttributes } from '@/api/commodity'
import { useBoolean } from '@shared/deps/ahooks'
import type { FormInstance } from '@shared/deps/antd'

// 商品属性
interface Attribute {
	code: string // 物料代码/生产用编码
	codeType: number // 商品编码类型
	displayName: string // 展示名称
	id: number // 主键
	propertyList: {
		id: number // 属性id
		name: string // 属性名称
		propertyItemId: number // 属性值id
		value: string // 属性值
	}[]
}

// 属性
interface Property {
	id: number // 主键
	name: string // 属性名称
	productLine: number // 产品线
	type: number // 属性类型
	itemList: {
		id: number // 主键
		value: string // 属性值
	}[]
}

function to<T, U = Error>(promise: Promise<T>, errorExt?: object): Promise<[U, undefined] | [null, T]> {
	return promise
		.then<[null, T]>((data: T) => [null, data])
		.catch<[U, undefined]>((err: U) => {
			if (errorExt) {
				const parsedError = Object.assign({}, err, errorExt)
				return [parsedError, undefined]
			}
			return [err, undefined]
		})
}

interface Props {
	selectProperty: Property[]
	code: string
	form: FormInstance
}

export default (props: Props) => {
	const { selectProperty, code, form } = props
	// 维护属性loading
	const [maintainLoading, { setTrue: setMaintainLoading, setFalse: offMaintainLoading }] = useBoolean(false)
	const [selectData, setSelectData] = useState<Record<number, { id: number; value: string }[]>>({})
	// 商品属性
	const [attributeInfo, setAttributeInfo] = useState<Attribute[]>([])
	// 查看商品属性
	const _getAttributes = async () => {
		setMaintainLoading()
		const [err, res] = await to<{ data: Attribute[] }>(getAttributes({ id: Number(code) }))
		offMaintainLoading()
		if (err) return
		const { data } = res
		const handleData = data.map((item: Attribute) => {
			const handleItem = { ...item }
			// 接口id集合
			const reqIDArr = handleItem.propertyList ? handleItem.propertyList.map(i => i.id) : []
			// 选择id集合
			const selectIDArr = selectProperty.map(i => i.id)
			// 增加操作
			const isInclude = reqIDArr.every(i => selectIDArr.includes(i))
			// 删除操作
			const isIncluded = selectIDArr.every(i => reqIDArr.includes(i))
			// 选择属性和接口属性差异部分数组
			let differencesArr: { id: number; name: string }[] = handleItem.propertyList
				? selectProperty.filter(i => !handleItem.propertyList.some(j => i.id === j.id))
				: selectProperty
			// 去异求同数组
			const sameArr = handleItem.propertyList
				? handleItem.propertyList.filter(i => selectProperty.some(j => i.id === j.id))
				: (selectProperty as unknown as { id: number; name: string; propertyItemId: number; value: string }[])
			if (handleItem.propertyList) {
				if (isInclude || isIncluded) {
					if (isIncluded) {
						console.log('isIncluded')
						// 	删除操作
						handleItem.propertyList = handleItem.propertyList.filter(i => sameArr.some(j => i.id === j.id))
					} else if (isInclude) {
						console.log('isInclude')
						const arr = differencesArr.map(item => {
							return {
								id: item.id,
								name: item.name
							} as {
								id: number
								name: string
								propertyItemId: number
								value: string
							}
						})
						// 增加操作
						handleItem.propertyList.push(...arr)
					}
				} else {
					const diffArr = differencesArr.map(item => {
						return {
							id: item.id,
							name: item.name
						} as {
							id: number
							name: string
							propertyItemId: number
							value: string
						}
					})
					handleItem.propertyList = diffArr.concat(sameArr)
				}
			} else {
				handleItem.propertyList = selectProperty.map(item => {
					return {
						id: item.id,
						name: item.name
					} as {
						id: number
						name: string
						propertyItemId: number
						value: string
					}
				})
			}
			console.log('handleItem===>', handleItem)
			return handleItem
		})
		setAttributeInfo(handleData)
	}
	useEffect(() => {
		_getAttributes()
		let arr: Record<number, { id: number; value: string }[]> = {}
		selectProperty.forEach(item => {
			const id = item.id
			arr[id] = item.itemList
		})
		setSelectData(arr)
	}, [])
	return (
		<Spin spinning={maintainLoading}>
			<Form form={form} labelCol={{ span: 7 }}>
				{attributeInfo.map((item: Attribute) => {
					return (
						<div key={item.id}>
							<TitleBar label={`生产用编码：${item.code}`} />
							<Form.Item
								required
								name={[item.id, 'displayName']}
								label="展示名称"
								initialValue={item.displayName}
							>
								<Input placeholder="请输入" />
							</Form.Item>
							{item.propertyList.map(
								(propertyItem: { id: number; name: string; value: string; propertyItemId: number }) => {
									return (
										<Form.Item
											key={propertyItem.id}
											name={[item.id, propertyItem.id]}
											label={propertyItem.name.slice(0, 10)}
											initialValue={propertyItem.propertyItemId}
											rules={[{ required: true, message: '请选择属性' }]}
										>
											<Select
												placeholder="请选择"
												fieldNames={{ label: 'value', value: 'id' }}
												options={selectData[propertyItem.id]}
											/>
										</Form.Item>
									)
								}
							)}
						</div>
					)
				})}
			</Form>
		</Spin>
	)
}
