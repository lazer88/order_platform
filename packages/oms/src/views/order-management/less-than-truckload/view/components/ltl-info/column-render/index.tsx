import Template from '@/components/template'
import React, { useMemo } from '@shared/deps/react'
import { ColumnWidgetProps } from './widgets/interface'
import widgets from './widgets'

const Index: React.FC<ColumnWidgetProps> = props => {
	const { isSelected, id, editable, dataIndex, index, logisticsCompany, paymentMethod, children, ...restProps } =
		props

	const RenderView = useMemo(() => widgets[dataIndex] ?? (() => <></>), [dataIndex])

	return (
		<td {...restProps}>
			<Template open={editable} fillers={children}>
				<RenderView
					isSelected={isSelected}
					id={id}
					index={index}
					dataIndex={dataIndex}
					logisticsCompany={logisticsCompany}
					paymentMethod={paymentMethod}
				/>
			</Template>
		</td>
	)
}

export default React.memo(Index)
