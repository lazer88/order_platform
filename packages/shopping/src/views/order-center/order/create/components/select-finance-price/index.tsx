import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useEffect } from '@shared/deps/react'
// import { TFinancePriceOpen, TProduct, TState, productColumns } from '../../config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Schema } from '@/components/form-render'
import { getFinancePriceApplication, getPriceListForOrder } from '@/api/order'
import ChooseModal from '@/components/choose-modal'
import { deepCopy } from '@/utils/common'
import { ExclamationCircleOutlined } from '@ant-design/icons'

import modules from './index.module.scss'
import { TFinancePriceOpen, TProduct, TState } from '../../interface'
import type { WidgetAddonsType } from '@shared/deps/form-render'
type props = {
	financePriceOpen: TFinancePriceOpen
	setFinancePriceOpen: any
	dict: any
	addons: WidgetAddonsType
	selectedRowKeys: React.Key[]
	onChange: (value: any) => void
	isMontyly: boolean
}
export default function index({
	financePriceOpen,
	setFinancePriceOpen,
	dict,
	addons,
	selectedRowKeys,
	onChange,
	isMontyly
}: props) {

	const columns = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 70,
			render: (text: string, record: any, index: number) => <div style={{ textAlign: 'center' }}>{index + 1}</div>
		},
		{
			title: '价格单号',
			dataIndex: 'code'
		},
		{
			title: '价格编号',
			dataIndex: 'priceCode'
		},
		{
			title: '特批',
			dataIndex: 'specialApprovalFlag',
			render: (text: boolean) => (text ? '是' : '否')
		},
		{
			title: '场景类型',
			dataIndex: 'sceneType',
			render: (text: string) => (text ? dict?.finance_price_application_scene_type[text] : '--')
		},
		{
			title: '状态',
			dataIndex: 'status',
			render: (text: number) => <span>{text ? dict?.finance_price_application_status[text] : ''}</span>
		},
		...(financePriceOpen?.isBatchAssociate
			? []
			: [
				{
					title: '可用数量',
					dataIndex: 'availableQuantity',
					render: (text: number) => text ?? '--'
				}
			])
	]
	const chooseConList: Schema = {
		codeAllLike: {
			type: 'string',
			title: '价格单号',
			max: 100,
			placeholder: '请输入价格单号',
			props: {
				allowClear: true
			}
		},
		priceCodeAllLike: {
			type: 'string',
			title: '价格编号',
			max: 100,
			placeholder: '请输入合同编码',
			props: {
				allowClear: true
			}
		}
	}
	// console.log('financePriceOpen', financePriceOpen)
	const { state }: TState = useLocation()

	const onSubmit = useMemoizedFn(async (e: any) => {
		let list: TProduct[] = deepCopy(addons?.getValues()?.goodsList)

		let priceListData: any
		if (financePriceOpen.isBatchAssociate) {
			let params = {
				priceApplicationId: e.id,
				excludeOrderId: state?.isEdit ? state?.id : null,
				commodityKeyList: financePriceOpen?.commodityKeyList
			}
			let res: any = await getPriceListForOrder(params)
			priceListData = res.data
		}
		console.log('批量关联价格申请单', list, financePriceOpen, priceListData);

		// return
		if (typeof financePriceOpen.index == 'number') {
			let newVal = fixData(e, list[financePriceOpen.index!])
			list[financePriceOpen.index!] = newVal
		} else {
			financePriceOpen.index?.map(v => {
				let key = priceListData?.findIndex((val: any) => val.commodityId == list[v.index].commodityId)
				if (key > -1) {
					let newVal = fixData(
						{
							...priceListData[key],
							priceListId: priceListData[key].priceListId,
							id: priceListData[key]?.id
						},
						list[v.index]
					)
					list[v.index] = newVal
				}
			})
		}
		onChange(list)
	})
	const fixData = useMemoizedFn((e: any, thisRecord: TProduct) => {
		let newRecord: TProduct = {
			...thisRecord,
			...e,
			selectPriceTypeKey: 0,
			commodityPriceType: void 0,
			canOrderNum: e?.availableQuantity,
			specifiedPriceId: void 0,
			commodityPriceName: void 0,
			id: thisRecord?.id,
			priceApplicationId: e.id,
			priceApplicationPriceListId: e.priceListId,
			estimatedPrice: e?.estimatedUnitPrice,
			priceApplicationNature: e?.nature || e?.priceApplicationNature,
			priceApplicationPriceCode: e?.priceCode || e?.priceApplicationPriceCode
		}
		if (isMontyly) {
			newRecord.originalQty = newRecord.orderQty
			newRecord.orderQty = newRecord.orderQty ? Math.min(newRecord.orderQty, e.availableQuantity) : 0
		}
		if (thisRecord?.commodityPrice || (thisRecord?.commodityPrice !== '' && !thisRecord?.commodityPrice)) {
			newRecord.commodityPrice =
				newRecord?.priceApplicationNature == '1' ? e.approvedUnitPrice : e.estimatedUnitPrice // 如果是预估类型的价格申请单，取的价格是预估价
			// form.setFieldValue(
			// 	[financePriceOpen?.productLine, thisRecord.index, 'commodityPrice'],
			// 	newRecord.commodityPrice
			// )
		}
		if (thisRecord?.commodityTotalQty > e.availableQuantity) {
			newRecord.commodityTotalQty = e.availableQuantity
			// console.log('assssssss', form, financePriceOpen.index)

			// form.setFieldValue(
			// 	[financePriceOpen?.productLine, thisRecord.index, 'commodityTotalQty'],
			// 	newRecord.commodityTotalQty
			// )
		}
		return newRecord
	})
	const batchMsgDom = () => {
		return (
			<div className={modules.batchMsg}>
				<div style={{ display: 'flex', justifyContent: 'space-between' }}>
					<span style={{ fontWeight: 'bold' }}>选择价格申请单</span>
					<div>
						已选择
						<span style={{ color: '#503fa6', fontWeight: 'bold', margin: '0 2px' }}>
							{selectedRowKeys?.length}
						</span>
						项
					</div>
				</div>
				<div>已勾选商品将使用以下选择的价格申请单</div>
				<div style={{ color: '#f03c3c' }}>
					<ExclamationCircleOutlined style={{ marginRight: '3px' }} />
					请确认，是否继续？
				</div>
			</div>
		)
	}
	return (
		<ChooseModal
			visible={financePriceOpen?.open}
			schemaList={chooseConList}
			title={financePriceOpen.title}
			keyName={'id'}
			type={'radio'}
			searchObj={{
				applicantType: financePriceOpen.applicantType,
				applicantId: financePriceOpen.applicantId,
				receiverCompanyId: financePriceOpen.receiverCompanyId,
				projectId: financePriceOpen?.projectId,
				commodityKey: financePriceOpen?.isBatchAssociate
					? null
					: {
						commodityId: financePriceOpen?.commodityId,
						productionCodeId: financePriceOpen?.productionCodeId
					},
				isBatchAssociate: financePriceOpen?.isBatchAssociate,
				commodityKeyList: financePriceOpen?.commodityKeyList,
				commodityClassification: financePriceOpen?.orderType == 4 ? 2 : 1,
				status: 70,
				orderType: state?.orderType,
				excludeOrderId: state?.isEdit ? state?.id : void 0
			}}
			showNoData={
				financePriceOpen.isNotErLei && selectedRowKeys?.length != financePriceOpen?.commodityKeyList?.length
			}
			columns={columns}
			onSubmit={onSubmit}
			onClose={() => {
				setFinancePriceOpen({ open: false })
			}}
			getList={getFinancePriceApplication}
			okButtonProps={{ value: financePriceOpen?.isBatchAssociate ? '批量使用' : '确定' }}
			batchMsg={financePriceOpen?.isBatchAssociate ? batchMsgDom() : void 0}
		></ChooseModal>
	)
}
