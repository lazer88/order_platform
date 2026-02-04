import { Form, InputNumber } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface'

const Index: React.FC<editRowProps> = props => {

	const { record, dataIndex, state, status, detail, sceneType, namePath, disabled } = props
	console.log(record);
	const adjustPrice = Form.useWatch(namePath ? [namePath, record.key, 'adjustPrice'] : [record.key, 'adjustPrice'])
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
					const noSpecialApproval = detail?.cachesData?.formRefValue_c?.specialApproval != null ? detail?.cachesData?.formRefValue_c?.specialApproval !== 1 :
						detail?.specialApproval != null && detail?.specialApproval == false
					if (detail?.nature && adjustPrice && noSpecialApproval && sceneType === 5 && adjustPrice < price) {
						throw new Error('不能小于出厂价')
					}
				}
			}
		]
	}, [record.adjustPrice, adjustPrice, detail?.cachesData?.formRefValue_c?.specialApproval, detail?.specialApproval])


	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.adjustPrice}
			rules={required}>
			<InputNumber
				disabled={disabled}
				controls={false}
				placeholder='请输入'
				precision={2}
				min={0.01}
				max={99999999.99}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
