import { Form } from '@shared/deps/antd'
import { WidgetProps } from '../../interface'
import React, { useMemo } from '@shared/deps/react'
import PaymentAccountSelect from './payment-account-select'

const Index: React.FC<WidgetProps> = props => {
	const logisticsCompany = Form.useWatch([props.id, props.index, 'logisticsCompany'])

	const required = useMemo(() => {
		return logisticsCompany !== '2' && props.isSelected && props.paymentMethod === 1
	}, [logisticsCompany, props.isSelected, props.paymentMethod])

	const disabled = useMemo(() => {
		return props.isSelected !== true || props.paymentMethod !== 1
	}, [props.paymentMethod, props.paymentMethod])

	return (
		<Form.Item
			name={[props.index, 'paymentAccountId']}
			rules={[{ required, message: '请选择物流公司对公打款账号' }]}
		>
			<PaymentAccountSelect disabled={disabled} />
		</Form.Item>
	)
}

export default React.memo(Index)
