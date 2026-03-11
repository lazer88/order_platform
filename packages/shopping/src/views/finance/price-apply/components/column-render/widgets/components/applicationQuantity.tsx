import { Form, InputNumber } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface'
import { getOptionsValue } from '../../../const'

const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, state, status, detail, sceneType, namePath } = props
	const applicationQuantity = Form.useWatch(namePath ? [namePath, record.key, 'applicationQuantity'] : [record.key, 'applicationQuantity'])

	const forecastCode = Form.useWatch(namePath ? [namePath, record.key, 'forecastCode'] : [record.key, 'forecastCode'])

	const required = useMemo(() => {
		return [
			{
				required: true,
				message: '请输入申请数量'
			},
			{
				validator: async () => {
					if (
						applicationQuantity &&
						(record.code || record.orderCode) &&
						record.commodityTotalQty < applicationQuantity
					) {
						throw new Error(`不能大于下单数量`)
					}
					if ((record.forecastCode || forecastCode) && applicationQuantity > 1) {
						const { priceCode, availableQuantity } = getOptionsValue(record.forecastCode || forecastCode)
						if (Number(availableQuantity) < applicationQuantity) throw new Error(`不能大于预报单可用数量`)
					}
				}
			}
		]
	}, [record.applicationQuantity, applicationQuantity, record.forecastCode, forecastCode])


	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.applicationQuantity}
			rules={required}>
			<InputNumber
				disabled={(Number(detail?.status) === 23 && detail?.naturePriceApplicationId) && location?.pathname?.includes('price-apply')}
				controls={false}
				placeholder='请输入'
				precision={0}
				max={99999}
				min={1}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
