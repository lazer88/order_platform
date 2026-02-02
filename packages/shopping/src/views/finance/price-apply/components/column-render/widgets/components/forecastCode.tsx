import { Form, InputNumber, Select, Spin } from '@shared/deps/antd'
import React, { useEffect, useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface';
import { listForecastQuotationForPriceApplicationUsed } from '@/api/finance/price-apply';
import { useSelector } from 'react-redux';
import { StoreState } from '@/store';
import { getOptionsValue } from '../../../const';
import { dict } from '@/views/finance/price-apply/add/const';


const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, state, detail, sceneType, namePath } = props
	const { user } = useSelector((store: StoreState) => store.counter)


	const forecastCode = Form.useWatch(namePath ? [namePath, record.key, 'forecastCode'] : [record.key, 'forecastCode'])
	const form = Form.useFormInstance()

	const [loading, setLoading] = React.useState(true)
	const [options, setOptions] = React.useState<any>([])


	const fetchOptions = async () => {
		const projectId = detail.projectId || detail.projectDetailState?.id || null
		listForecastQuotationForPriceApplicationUsed({
			priceApplicationSceneType: sceneType,
			projectId,
			channelOutletsId: state?.type !== 'edit' ? user.outletsId : detail.applicantId,
			commodityKey: {
				commodityId: record.commodityId,
				productionCodeId: record.productionCodeId,
				isCustomization: (record.isCustomizable || record.customization || record.isCustomize) ? 1 : 0,
			},
			excludePriceApplicationId: detail.id ?? null

		}).then((res: any) => {
			const testList = res?.data?.map((item: any) => {
				return {
					...item,
					key: `${item.priceCode}_${item.forecastQuotationPriceListId}_${item.sceneType}_${item.availableQuantity}_${item.approvedUnitPrice}`,
					label: `${dict?.finance_forecast_quotation_scene_type?.[item.sceneType]}(${item.priceCode})`,
				}
			})
			setOptions(testList)
			setLoading(false)
		}).catch(() => {
			setLoading(false)

		})
	}


	useEffect(() => {
		if ((record.forecastCode || forecastCode)) {
			const { availableQuantity, priceCode, forecastQuotationPriceListId, sceneType: preSceneType } = getOptionsValue(record.forecastCode || forecastCode)
			if (options.length === 0 && forecastQuotationPriceListId) {

				setOptions([{ key: forecastCode, label: `${dict?.finance_forecast_quotation_scene_type?.[preSceneType ?? 0]}(${priceCode})` }])
			}
			if (Number(availableQuantity) > 0) {
				form.validateFields([[record.key, 'applicationQuantity']])
			}
		}
	}, [forecastCode, dict])



	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.forecastCode ?? undefined}
			style={{ maxWidth: 220, textAlign: 'start' }}>
			<Select
				styles={{
					popup: {
						root: {
							width: 450,
						},
					},
				}}
				placeholder="请选择"
				options={options}
				popupRender={loading ? () => <Spin style={{ paddingLeft: '10px' }} size="small" /> : undefined}
				optionRender={(option: any) => {
					const { key, label } = option?.data ?? {}
					const { sceneType: preSceneType, availableQuantity } = getOptionsValue(key)
					return <div
						style={{
							display: 'flex',
							justifyContent: 'space-between',
						}}
					>
						<div style={{
							width: 300,
							display: 'block',
							whiteSpace: 'normal',
							wordBreak: 'break-all',
							overflowWrap: 'break-word',
							wordWrap: 'break-word',
						}}>
							{label}
						</div>
						<div style={{
							width: 100,
							display: 'block',
							whiteSpace: 'normal',
							wordBreak: 'break-all',
							overflowWrap: 'break-word',
							wordWrap: 'break-word',
						}}>{`可用数量: ${Number(preSceneType) === 1 ? availableQuantity : '--'}`}</div>
					</div>
				}}
				fieldNames={{ label: 'label', value: 'key' }}
				onOpenChange={(open) => {
					if (open && loading) {
						fetchOptions()
					}
				}}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
