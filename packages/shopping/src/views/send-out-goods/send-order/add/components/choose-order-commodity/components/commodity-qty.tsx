import { Form, Input } from '@shared/deps/antd'
import { ChangeEvent, FC } from '@shared/deps/react'
import React from '@shared/deps/react'
interface IProps {
	index: number
	initialValue: string
	notShippedQtySum: string
	// selectedRowKeys: React.Key[]
	code: string
	onQtyBlur: (e: ChangeEvent<HTMLInputElement>, code: string) => void
}

const Index: FC<IProps> = (props: IProps) => {
	const { index, initialValue, notShippedQtySum, code, onQtyBlur } = props
	return (
		<Form.Item
			name={[index, 'commodityQty']}
			initialValue={initialValue}
			rules={[
				{
					required: true,
					validator: async (rule, value) => {
						if (value > notShippedQtySum) {
							throw new Error('不能超过未申请发货数量')
						}
					}
				},
				{
					validator: async (rule, value) => {
						if (value && /[^0-9]/.test(value)) {
							throw new Error('请输入数字')
						} else if (value && +value == 0) {
							throw new Error('最低数量不能小于1')
						}
					}
				},
				// ...(selectedRowKeys.includes(code) ? [{ required: true, message: '请填写本次申请发货数量' }] : [])
			]}
		>
			<Input style={{ width: '80px' }} onBlur={e => onQtyBlur(e, code)}></Input>
		</Form.Item>
	)
}

export default React.memo(Index, (oldProps, newProps) => {
	return JSON.stringify(oldProps) === JSON.stringify(newProps)
})
