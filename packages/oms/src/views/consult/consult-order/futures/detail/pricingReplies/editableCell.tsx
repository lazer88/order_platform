import { Form, Input, InputNumber, Select } from '@shared/deps/antd'
import { Item } from './interface'
import { FormInstance, Rule } from 'antd/lib/form'
import { debounce } from '@shared/deps/lodash'
import React from '@shared/deps/react'
interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	title: any
	record: Item
	index: number
	maxLength: number
	max?: number
	min?: number
	disabled?: boolean
	onChangeValue: (e: React.ChangeEvent<HTMLInputElement>) => void
	inputIngFn: (e: React.ChangeEvent<HTMLInputElement>) => void
	widget: string
	rules?: Rule[]
	options: { label: string; value: string | number }[]
	children: React.ReactNode
}
const TxtShow = ({ value }: any) => {
	console.log('value', value)

	return <span>{value ?? '--'}</span>
}
const Index: React.FC<EditableCellProps> = ({
	editing,
	dataIndex,
	widget,
	options,
	maxLength,
	title,
	record,
	index,
	children,
	placeholder,
	rules,
	max,
	min,
	onChangeValue,
	disabled,
	...restProps
}) => {
	let inputNode = <></>

	switch (widget) {
		case 'select':
			inputNode = (
				<Select options={options} disabled={disabled} allowClear placeholder={'请选择' + placeholder}></Select>
			)
			break
		case 'input':
			inputNode = <Input maxLength={maxLength} placeholder={'请输入' + placeholder}></Input>
			break
		case 'inputNumber':
			inputNode = <InputNumber max={max ?? 100} min={min ?? 0} placeholder={'请输入' + placeholder}></InputNumber>
			break
		case 'selectCode':
			inputNode = (
				<Input
					maxLength={maxLength}
					placeholder={'请输入' + placeholder}
					onChange={debounce(onChangeValue, 1000)}
				></Input>
			)
			break
		case 'txtShow':
			inputNode = <TxtShow></TxtShow>
			break
		default:
			break
	}
	return (
		<td {...restProps}>
			{editing ? (
				<Form.Item
					name={dataIndex}
					style={{ margin: 0 }}
					// getValueFromEvent={e => defaultSearchInput(e.target.value)}
					// initialValue={record[dataIndex as keyof Item]}
					rules={rules}
				>
					{inputNode}
				</Form.Item>
			) : (
				children
			)}
		</td>
	)
}
const EditableCell = React.memo(Index)
export default EditableCell
