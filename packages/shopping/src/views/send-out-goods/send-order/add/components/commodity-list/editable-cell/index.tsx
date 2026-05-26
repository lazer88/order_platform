import Template from '@/components/template'
import { ColumnWidgetProps } from './widgets/interface'
import widgets from './widgets'
import { memo, useMemo } from '@shared/deps/react'
import { Form } from '@shared/deps/antd'

const Index: React.FC<ColumnWidgetProps> = props => {
	const { index, dataIndex, commodityInfo, getPayableAmount, ...restProps } = props
	const RenderView = useMemo(() => widgets[dataIndex] ?? (() => <></>), [dataIndex])
	const form = Form.useFormInstance()
	const record = Form.useWatch(['commodityDetails', index], form)

	const dataIndexArr = [
		'commodityQty',
		'commodityPriceType',
		'commodityPrice',
		'commodityCode',
		'opptyProjectInfoDTO',
		'relatedContractInfoId',
		'relatedFinanceQuotationPriceListId'
	]
	return (
		<td {...restProps}>
			<Template open={dataIndexArr.includes(dataIndex)} fillers={props.children}>
				<RenderView
					index={index}
					dataIndex={dataIndex}
					commodityInfo={commodityInfo}
					record={record}
					getPayableAmount={getPayableAmount}
					deliveryId={props.deliveryId}
				/>
			</Template>
		</td>
	)
}
export default memo(Index)
