import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useEffect } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Schema } from '@/components/form-render'
import { getAppointPriceList, getFinancePriceApplication, getPriceListForOrder, getRebatePricesPage } from '@/api/order'
import ChooseModal from '@/components/choose-modal'
import { deepCopy } from '@/utils/common'
import { ExclamationCircleOutlined } from '@ant-design/icons'

import modules from './index.module.scss'
import { productColumns, TAppointPriceArr, TAppointPriceOpen, TProduct, TState } from '../../interface'
import { WidgetAddonsType } from '@shared/deps/form-render'
type props = {
	appointPriceOpen: TAppointPriceOpen
	setAppointPriceOpen: any
	dict: any
	addons: WidgetAddonsType
	onChange: (value: any) => void
	commodityList: TProduct[]
}
const Index = ({
	appointPriceOpen,
	setAppointPriceOpen,
	dict,
	addons,
	onChange,
	commodityList
}: props) => {
	const columns = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 70,
			render: (text: string, record: any, index: number) => <div style={{ textAlign: 'center' }}>{index + 1}</div>
		},
		{
			title: '价格表名称',
			dataIndex: 'name'
		}
	]
	const chooseConList: Schema = {
		nameAllLike: {
			type: 'string',
			title: '价格表名称',
			max: 100,
			placeholder: '请输入价格表名称',
			props: {
				allowClear: true
			}
		}
	}
	console.log('appointPriceOpen', appointPriceOpen)
	const { state }: TState = useLocation()
	console.log('state', state)

	const onSubmit = useMemoizedFn(async (priceAppointObj: TAppointPriceArr) => {
		console.log(priceAppointObj, appointPriceOpen)
		let list: TProduct[] = deepCopy(commodityList)
		let thisRecord: TProduct
		appointPriceOpen.commodityKeyList?.map(v => {
			thisRecord = list[v.index]
			console.log(thisRecord)

			let newVal = fixData(
				{
					...priceAppointObj,
					specifiedPriceId: priceAppointObj.priceId || priceAppointObj?.specifiedPriceId
				},
				thisRecord
			)
			list[v.index] = newVal
		})
		addons.validateFields()
		onChange(list)
	})
	const fixData = useMemoizedFn((e: TAppointPriceArr, thisRecord: TProduct) => {
		const { id, commodityId, productionCodeId, commodityPrice } = thisRecord ?? {}
		let val = e.priceCommodityVOList?.find(item =>
			item.productionCodeId
				? productionCodeId === item.productionCodeId && commodityId === item.commodityId
				: commodityId === item.commodityId
		)
		let newRecord: TProduct = {
			...thisRecord,
			id,
			specifiedPriceId: e.type == 3 ? e.specifiedPriceId : e?.id,
			priceRelationId: val?.relationId,
			commodityPriceType: e.type,
			canOrderNum: val?.availableRebateNum,
			availableQuantity: val?.availableRebateNum,
			commodityTotalQty: val?.availableRebateNum && thisRecord?.commodityTotalQty > val?.availableRebateNum ? val?.availableRebateNum : thisRecord?.commodityTotalQty,
			actualPaymentPrice: val?.price,
			commodityPrice: val?.price,
			commodityPriceName: e.name,
			selectPriceTypeKey: 0,
			priceApplicationCode: undefined,
			priceApplicationId: undefined,
			priceApplicationNature: undefined,
			priceApplicationPriceListId: undefined,
			priceApplicationSceneType: undefined
		}

		return newRecord
	})
	const batchMsgDom = () => {
		return (
			<div className={modules.batchMsg}>
				<div style={{ display: 'flex', justifyContent: 'space-between' }}>
					<span style={{ fontWeight: 'bold' }}>选择{appointPriceOpen.isRelation ? "返利价" : "指定价格表"}</span>
					<div>
						已选择
						<span style={{ color: '#503fa6', fontWeight: 'bold', margin: '0 2px' }}>
							{appointPriceOpen?.selectedRowKeys?.length}
						</span>
						项
					</div>
				</div>
				<div>已勾选商品将使用以下选择的价格表</div>
				<div style={{ color: '#f03c3c' }}>
					<ExclamationCircleOutlined style={{ marginRight: '3px' }} />
					请确认，是否继续？
				</div>
			</div>
		)
	}
	return (
		<ChooseModal
			visible={appointPriceOpen?.open}
			schemaList={chooseConList}
			title={appointPriceOpen.title}
			keyName={'priceId'}
			type={'radio'}
			searchObj={{
				orderType: state?.orderType,
				channelOutletsId: appointPriceOpen?.channelOutletsId,
				parentChannelOutletsId: appointPriceOpen?.parentChannelOutletsId,
				commodityKeyList: appointPriceOpen.commodityKeyList,
				regionCode: appointPriceOpen?.regionCode,
				// orderType: state?.orderType,
				excludeOrderId: state?.isEdit ? state?.id : void 0
			}}
			showNoData={appointPriceOpen.showNoData}
			isLocalSearch
			noPagination={true}
			columns={columns}
			onSubmit={onSubmit}
			onClose={() => {
				setAppointPriceOpen({ open: false })
			}}
			okButtonProps={{ value: '批量使用' }}
			getList={appointPriceOpen?.isRelation ? getRebatePricesPage : getAppointPriceList}
			batchMsg={appointPriceOpen?.isBatchAssociate ? batchMsgDom() : void 0}
		></ChooseModal>
	)
}
export default React.memo(Index)
