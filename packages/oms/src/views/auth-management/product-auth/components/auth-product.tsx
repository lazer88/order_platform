import React, { useEffect } from '@shared/deps/react'
import { Button, Cascader, Radio, RadioChangeEvent, TreeSelect } from '@shared/deps/antd'
import { PlusOutlined, CloseOutlined } from '@ant-design/icons'
import type { DrawerFormState } from '../index'
import { WidgetProps } from '@shared/deps/form-render'
import { useSetState } from '@shared/deps/ahooks'
import { getDictInfo } from '@/utils/common'
import modules from './authobj.module.scss'
import { STRUCTURE } from '@/utils/dict.handler'
interface Option {
	value: string | number
	label: string
	children?: Option[]
	disabled?: boolean
}
const dict = await getDictInfo('tool_authorization_detail_type,', false, STRUCTURE.OBJECT_MAP)
console.log(dict)

export default function authProductView(props: WidgetProps) {
	const onChange = (e: RadioChangeEvent) => {
		// console.log(props.addons.getValues())
		props.addons.setValueByPath(props.addons.dataPath, {
			...props.value,
			type: e.target.value
		})
		props?.addons.removeErrorField(props.addons.dataPath)
	}
	const categoryChange = (e: any) => {
		props.addons.setValueByPath(props.addons.dataPath, {
			...props.value,
			productList: e
		})
		props?.addons.removeErrorField(props.addons.dataPath)
	}
	return (
		<div style={{ width: '517px' }}>
			<Radio.Group onChange={onChange} value={props.value?.type} disabled={props.value?.disabled}>
				{dict.map?.tool_authorization_detail_type.map((item: { value: string; label: string }) => {
					return (
						<Radio key={item.value} value={item.value}>
							{item.label}
						</Radio>
					)
				})}
			</Radio.Group>
			{props.value?.type == 2 ? (
				<div style={{ marginTop: '20px' }}>
					{props.value?.disabled ? (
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
						// <Cascader
						// 	style={{ width: '100%' }}
						// 	options={props.value?.options}
						// 	onChange={categoryChange}
						// 	fieldNames={{ label: 'name', value: 'id' }}
						// 	multiple
						// 	value={props.value?.productList}
						// 	disabled={props.value?.disabled}
						// 	// maxTagCount="responsive"
						// />
						<TreeSelect
							disabled={props.value?.disabled}
							showSearch
							style={{ width: '100%' }}
							treeNodeFilterProp="name"
							value={props.value?.productList}
							fieldNames={{ label: 'name', value: 'id' }}
							dropdownStyle={{ maxHeight: 600, overflow: 'auto' }}
							showCheckedStrategy={'SHOW_ALL'}
							allowClear
							multiple
							maxTagCount="responsive"
							onChange={categoryChange}
							treeData={props.value?.options}
						/>
					)}
				</div>
			) : (
				<></>
			)}
		</div>
	)
}
