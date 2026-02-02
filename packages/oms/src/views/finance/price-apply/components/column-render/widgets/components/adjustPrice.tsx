import { Form, InputNumber } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface'

const Index: React.FC<editRowProps> = props => {
    const { record, dataIndex, detail, disabled } = props
	const adjustPrice = Form.useWatch([record.key, 'adjustPrice'])
	const required = useMemo(() => {
		return [
			{
				required: true,
				message: '请输入调整单价'
			},
			{
				validator: async () => {
					const price =
						detail?.nature === 1
							? record.formalFactoryPrice ?? 0
							: record.estimateFactoryPrice ?? 0
					if (detail?.nature && adjustPrice && detail?.specialApproval !== true && detail?.sceneType === 5 && Number(adjustPrice) < Number(price)) {
						throw new Error('不能小于出厂价')
					}
				}
			}
		]
	}, [record.adjustPrice, adjustPrice])


	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.adjustPrice}
			rules={required}>
			<InputNumber
				disabled={disabled}
				placeholder='请输入'
				controls={false}
				precision={2}
				min={0.01}
				max={99999999.99}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
