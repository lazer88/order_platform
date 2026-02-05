import { Form, InputNumber } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface'

const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, state, status, detail, sceneType, namePath } = props
	const applicationUnitPrice = Form.useWatch(namePath ? [namePath, record.key, 'applicationUnitPrice'] : [record.key, 'applicationUnitPrice'])

	console.log(detail?.cachesData?.formRefValue_c?.specialApproval, detail?.specialApproval);

	const required = useMemo(() => {
		return [
			{
				required: true,
				message: '请输入申请单价'
			},
			{
				validator: async () => {
					const price =
						['add', 'edit', 'import'].includes(state?.type) &&
							(['add', 'import', 'setPrice'].includes(record.priceType ?? '') ||
								status === 23)
							? record.factoryPrice ?? 0
							: detail?.nature === 1
								? record.formalFactoryPrice ?? 0
								: record.estimateFactoryPrice ?? 0
					const noSpecialApproval = detail?.cachesData?.formRefValue_c?.specialApproval != null ? detail?.cachesData?.formRefValue_c?.specialApproval !== 1 :
						detail?.specialApproval != null && detail?.specialApproval == false
					if (
						applicationUnitPrice &&
						noSpecialApproval &&
						sceneType === 5 &&
						applicationUnitPrice < price
					) {
						throw new Error('不能小于出厂价')
					}
				}
			}
		]
	}, [record.applicationUnitPrice, applicationUnitPrice, detail?.cachesData?.formRefValue_c?.specialApproval, detail?.specialApproval])


	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.applicationUnitPrice}
			rules={required}>
			<InputNumber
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
