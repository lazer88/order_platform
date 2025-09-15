import { useEffect, useState } from '@shared/deps/react'
import HeaderInfo from './header-info'
import { getApprovalAdjust, getPriceAdjustApprovalDetail, getPriceAdjustApprovalDetailForRebatePrice, getPriceTypeByAdjustId } from '@/api/finance/price-list'
import { getBtnJurisdiction, showStringByLength, toPrice } from '@/utils'
import { dict } from '../config'
import BasicAdjustApproval from './basic-adjust-approval'
import OtherAdjustApproval from './other-adjust-approval'
import { PRICE_TYPE_ENUM } from '../../config'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { Button, Spin } from '@shared/deps/antd'
import AdjustRecord from '../../rebate-price/view/components/adjust-record/adjust-record'
import TitleBar from '@/components/title-bar'
import Template from '@/components/template'
import { exportRebatePriceAdjust } from '../../until'

interface Props {
	adjustId: number
}

interface ITableItem {
	type: number
	model: string
	content: string | null
	code: string
	beforeValue: string
	afterValue: string
}

const AdjustApproval = (props: Props) => {
	const { adjustId } = props
	const [headInfo, setHeadInfo] = useState<any>()
	const [priceType, setPriceType] = useState(0)
	const [adjustData, setAdjustData] = useState<{
		createdTime: number
		createdByName: string
		detailVOList: any
		customerInfoList: []
	}>({ createdTime: 0, createdByName: '', detailVOList: [], customerInfoList: [] })
	const [businessClassification, setBusinessClassification] = useState(0)
	const [loading, setLoading] = useState(false)
	const [exportLoading, setExportLoading] = useState<boolean>(false)

	useEffect(() => {
		if (adjustId) getPriceType()
	}, [adjustId])

	//  获取价格类型
	const getPriceType = useMemoizedFn(() => {
		getPriceTypeByAdjustId(adjustId).then(({ data }) => {
			setPriceType(data)
			getAdjustData(data)
		})
	})

	//  获取调整单数据
	const getAdjustData = async (type: PRICE_TYPE_ENUM) => {
		setLoading(true)
		try {
			const result = await (
				type === PRICE_TYPE_ENUM.BASIC
					? getApprovalAdjust(adjustId)
					: type === PRICE_TYPE_ENUM.REDATE
						? getPriceAdjustApprovalDetailForRebatePrice(adjustId)
						: getPriceAdjustApprovalDetail(adjustId)
			)
			const { data } = result
			setHeadInfo(data)
			setAdjustData(data?.priceAdjustVO)
			setBusinessClassification(data?.businessClassification)
		} catch {
		} finally {
			setLoading(false)
		}
	}

	return (
		<>
			<Spin spinning={loading}>
				<div style={{ marginBottom: 16 }}>
					<HeaderInfo headInfo={headInfo} />
				</div>
				{
					priceType === PRICE_TYPE_ENUM.BASIC
						? (
							<BasicAdjustApproval adjustData={adjustData} businessClassification={businessClassification} adjustId={adjustId} />
						)
						: priceType === PRICE_TYPE_ENUM.REDATE
							? (
								<div style={{ position: 'relative' }}>
									<TitleBar label="调整申请" />
									<div style={{ position: 'absolute', left: 90, top: 0, }}>
										<Template
											open={
												getBtnJurisdiction('/finance/price-list/rebate-price/export')
											}
										>
											<Button
												type="primary"
												onClick={() => exportRebatePriceAdjust(adjustId, setExportLoading)}
												loading={exportLoading}
											>
												导出
											</Button>
										</Template>
									</div>
									<AdjustRecord
										id={adjustId}
										dict={dict}
										priceStatus={headInfo?.status ?? 0}
										businessClassification={headInfo?.businessClassification ?? 0}
										productLineValue={headInfo?.productLineValue ?? 0}
										type={'approval'}
									/>
								</div>)
							: (
								<OtherAdjustApproval priceType={priceType} adjustData={adjustData} />
							)
				}

			</Spin>
		</>
	)
}

export default AdjustApproval
