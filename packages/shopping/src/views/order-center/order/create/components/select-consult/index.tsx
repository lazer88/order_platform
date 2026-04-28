import React, { useEffect } from '@shared/deps/react'
// import { TFinancePriceOpen, TProduct, productColumns } from '../../config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Schema } from '@/components/form-render'
import { getConsultOfProduct, getFinancePriceApplication, getToolConsultOfProduct } from '@/api/order'
import ChooseModal from '@/components/choose-modal'
import { deepCopy } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { title } from 'process'
import { TFile } from '../new-inline-upload'
import { TConsultOpen, TProduct } from '../../interface'
import { ORDER_TYPE } from '../../newConfig'
type props = {
	consultOpen: TConsultOpen
	setConsultOpen: any
	dict: any
	onChange: (value: any) => void
	commodityList: TProduct[]
}
// type TConsultDetail={
// 	code:string

// }
const Index = ({ consultOpen, setConsultOpen, dict, commodityList, onChange }: props) => {
	// console.log(dict)
	console.log(commodityList)

	const columns = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 70,
			render: (text: string, record: any, index: number) => <div style={{ textAlign: 'center' }}>{index + 1}</div>
		},
		{
			title: '咨询单号',
			dataIndex: 'code',
			render: (text: string) => <span style={{ color: '#503FA6' }}>{text}</span>
		},
		{
			title: '咨询类型',
			dataIndex: 'consultType',
			render: (text: string) => {
				const dictMap = [4, 2].includes(consultOpen.orderType)
					? dict?.consult_order_delivery_type
					: dict?.consult_commercial_tool_type
				return text ? dictMap?.[text] : '/'
			}
		},
		...([4, 2].includes(consultOpen.orderType)
			? [
					consultOpen.orderType == 4
						? {
								title: '产品系列',
								dataIndex: 'itemPageOrderVOS',
								render: (itemPageOrderVOS: { categoryName: string }[]) =>
									itemPageOrderVOS?.[0]?.categoryName ?? '/'
						  }
						: {
								title: '产品系列',
								dataIndex: 'replyPageOrderVO',
								render: (replyPageOrderVO: { series: string }) => replyPageOrderVO?.series ?? '/'
						  },
					consultOpen.orderType == 4
						? {
								title: '机组型号',
								dataIndex: 'replyDeviceDetailsPageOrderVO',
								render: (replyDeviceDetailsPageOrderVO: { greeCommodityModel: string }) =>
									replyDeviceDetailsPageOrderVO.greeCommodityModel ?? '/'
						  }
						: {
								title: '机组型号',
								dataIndex: 'replyPageOrderVO',
								render: (replyPageOrderVO: { applicationModel: string }) =>
									replyPageOrderVO.applicationModel ?? '/'
						  },
					consultOpen.orderType == 4
						? {
								title: '供货期（天）',
								dataIndex: 'replyDeviceDetailsPageOrderVO',
								render: (replyDeviceDetailsPageOrderVO: { deliveryTime: string }) =>
									replyDeviceDetailsPageOrderVO?.deliveryTime ?? '/'
						  }
						: {
								title: '供货期（天）',
								dataIndex: 'replyPageOrderVO',
								render: (replyPageOrderVO: { deliveryCycle: string }) =>
									replyPageOrderVO?.deliveryCycle ?? '/'
						  }
			  ]
			: [
					{
						title: '产品系列',
						dataIndex: 'categoryName',
						render: (text: string) => (text ? text : '--')
					},
					{
						title: '商品型号',
						dataIndex: 'model',
						render: (text: string) => (text ? text : '--')
					}
			  ]),
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			width: 180,
			sorter: (a: { createdTime: any }, b: { createdTime: any }) => a.createdTime! - b.createdTime!,
			render: (text: number) => {
				return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		}
	]
	useMemoizedFn(() => {
		console.log('获取产品系列数据')
	})

	const onSubmit = useMemoizedFn((e: any) => {
		console.log(e, consultOpen)
		// commodityList[consultOpen.index]?.
		// return
		// let data: productColumns[] = deepCopy(tableData)
		let selectionReportFile =
			consultOpen.orderType == 4
				? e?.itemPageOrderVOS?.[0]?.selectionChecklist
				: e?.replyPageOrderVO?.selectionReportFile
		let deliveryPeriod =
			consultOpen.orderType == 4
				? e?.replyDeviceDetailsPageOrderVO?.deliveryTime
				: e?.replyPageOrderVO?.deliveryCycle
		let file: TFile[] | undefined = void 0
		if (selectionReportFile) {
			try {
				file = JSON.parse(selectionReportFile)?.map((v: { fileName: any; fileUrl: any }) => ({
					name: v.fileName,
					src: v.fileUrl
				}))
			} catch (error) {}
		}
		commodityList[consultOpen?.index] = {
			...commodityList[consultOpen.index],
			...e,
			id: commodityList[consultOpen.index]?.id,
			consultOrderDeliveryId: e?.id || e?.consultId,
			deliveryPeriod: deliveryPeriod,
			specialInquiryNumber: e?.code,
			selectionReport: file,
			selectionNum: e?.itemPageOrderVOS?.[0]?.selectionNum
		}
		onChange(commodityList)
	})

	return (
		<ChooseModal
			visible={consultOpen?.open}
			title={'选择咨询单'}
			keyName={'id'}
			type={'radio'}
			searchObj={
				[ORDER_TYPE.SPECIALIZEDTOOL_ORDER, ORDER_TYPE.AUXILIARYMATERIALS_ORDER].includes(consultOpen?.orderType)
					? {
							consultType: consultOpen?.orderType == ORDER_TYPE.SPECIALIZEDTOOL_ORDER ? 9 : 8,
							modelAllLike: consultOpen?.model,
							projectId: consultOpen?.opptyProjectId,
							status: 90
					  }
					: {
							model: consultOpen?.model,
							isQuerySecondOrderConsult: consultOpen?.orderType == 4,
							opptyProjectIdList: [consultOpen?.opptyProjectId]
					  }
			}
			columns={columns}
			onSubmit={onSubmit}
			onClose={() => setConsultOpen({ open: false })}
			getList={
				[ORDER_TYPE.SPECIALIZEDTOOL_ORDER, ORDER_TYPE.AUXILIARYMATERIALS_ORDER].includes(consultOpen?.orderType)
					? getToolConsultOfProduct
					: getConsultOfProduct
			}
		></ChooseModal>
	)
}
export default React.memo(Index)
