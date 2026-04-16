import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { Button, message, Spin, Tabs } from '@shared/deps/antd'
import Icon, { ExclamationCircleOutlined } from '@ant-design/icons'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
import GoodsTable from './components/goods-table'
import ContractModal, { QuotationList } from './components/contract-modal'
import { getContractOrderCommodity, getObjectsName, orderSettleContract } from '@/api/home'
import type { CommodityList, FailGoods, GoodsList, GoodsNum } from './type'
import type { WidgetProps } from '@shared/deps/form-render'
import './index.scss'
import Template from '@/components/template'
import NoPermission from '@/components/no-permission'
import ScrollBar from '@/components/scroll-bar'
import { useNavigate } from 'react-router-dom'
import { toPrice } from '@/utils'
import { useSetState } from '@shared/deps/ahooks'
import MyModal, { ModalState } from '@/views/order-center/order/components/my-modal'
import { keyObj } from './components/config'

export default () => {
	// formRender实例
	// const tableRef = useRef<HTMLFormElement>(null)
	const formRef = useRef<FormInstance>(null)
	// 商品信息tab数量
	const [goodsNum, setGoodsNum] = useState<GoodsNum>({
		standard: 0,
		nonstandard: 0,
		secondOrder: 0,
		specializedTool: 0,
		auxiliaryMaterials: 0
	})
	// 选择合同弹窗
	const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
	const [changFlag, setChangeFlag] = useState<number>(0)
	const [tableList, setTableList] = useState<{
		nonstandardList: GoodsList[]
		standardList: GoodsList[]
		secondClassList: GoodsList[]
		specializedToolList: GoodsList[]
		auxiliaryMaterialsList: GoodsList[]
	}>({
		nonstandardList: [],
		standardList: [],
		secondClassList: [],
		specializedToolList: [],
		auxiliaryMaterialsList: []
	})
	// 合同信息
	const [contractInfo, setContractInfo] = useState<{
		id: number
		contractName: string
		orderQuotationForOrderDTOList: QuotationList[]
	}>()
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '操作失败',
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	}) // 提交错误后的提示弹窗
	// 受理方、提货方和受理方
	const [objName, setObjName] = useState<{ consigneeName: string; customerName: string; receiverName: string }>()
	// 是否可下单
	const [isOrder, setIsOrder] = useSetState<{ canOrder: boolean; tips?: string }>({ canOrder: false, tips: '' })
	useEffect(() => {
		// formRender赋值
		formRef.current?.setValues({
			choseContract: contractInfo?.contractName,
			customerName: objName?.customerName ? objName?.customerName : '--',
			consigneeName: objName?.consigneeName ? objName?.consigneeName : '--',
			receiverName: objName?.receiverName ? objName?.receiverName : '--'
		})
	}, [objName])
	// 选择合同弹窗关闭事件
	const handleModalClose = () => {
		setIsModalOpen(false)
	}
	// 选择合同弹窗确认回调
	const handleConfirm = (info: {
		id: number
		contractName: string
		orderQuotationForOrderDTOList: QuotationList[]
	}) => {
		console.log('handleConfirm', info)
		const { id, contractName, orderQuotationForOrderDTOList } = info
		setContractInfo({ id, contractName, orderQuotationForOrderDTOList })
		if (
			id !== null &&
			orderQuotationForOrderDTOList !== null &&
			orderQuotationForOrderDTOList !== undefined &&
			orderQuotationForOrderDTOList?.length
		) {
			_getObjectsName({ id, quotationId: orderQuotationForOrderDTOList[0]?.financeQuotationId })
			setChangeFlag(changFlag + 1)
			_getTableList({ id, orderQuotationForOrderDTOList })
		} else {
			setChangeFlag(changFlag + 1)
			setIsOrder({ canOrder: false, tips: '该合同不存在【报价单】，无法下单' })
			setObjName({ consigneeName: '', customerName: '', receiverName: '' })
		}
		setIsModalOpen(false)
		console.log('handleConfirm=======>')
	}
	const _getTableList = async ({
		id,
		orderQuotationForOrderDTOList
	}: {
		id: number
		orderQuotationForOrderDTOList: QuotationList[]
	}) => {
		setTableLoading(true)
		const res: {
			data: {
				nonstandardList: GoodsList[]
				standardList: GoodsList[]
				secondClassList: GoodsList[]
				specializedToolList: GoodsList[]
				auxiliaryMaterialsList: GoodsList[]
			}
		} = await getContractOrderCommodity({
			contractId: id,
			quotationInfoList: orderQuotationForOrderDTOList?.map(v => ({
				quotationId: v.financeQuotationId,
				version: v?.quotationPriceListVersion
			}))
		})
		console.log(res)
		setTableLoading(false)
		setTabsType('1')
		const handleNonstandardList =
			res?.data.nonstandardList?.map(item => {
				return { ...item, commodityTotalQty: 1, actualPaymentPrice: null }
			}) ?? []
		const handleStandardList =
			res?.data?.standardList?.map(item => {
				return { ...item, commodityTotalQty: 1, actualPaymentPrice: null }
			}) ?? []
		const handleSecondClassList =
			res?.data?.secondClassList?.map(item => {
				return { ...item, commodityTotalQty: 1, actualPaymentPrice: null }
			}) ?? []
		const handleSpecializedToolList =
			res?.data?.specializedToolList?.map(item => {
				return { ...item, commodityTotalQty: 1, actualPaymentPrice: null }
			}) ?? []
		const handleAuxiliaryMaterialsList =
			res?.data?.auxiliaryMaterialsList?.map(item => {
				return { ...item, commodityTotalQty: 1, actualPaymentPrice: null }
			}) ?? []
		setIsOrder({
			canOrder:
				handleNonstandardList?.length +
					handleStandardList?.length +
					handleSecondClassList?.length +
					handleSpecializedToolList?.length +
					handleAuxiliaryMaterialsList?.length >
				0,
			tips: '该合同【报价单】为【变更中、已变更】或 已被替换，无法下单'
		})
		setTableList({
			nonstandardList: handleNonstandardList,
			standardList: handleStandardList,
			secondClassList: handleSecondClassList,
			specializedToolList: handleSpecializedToolList,
			auxiliaryMaterialsList: handleAuxiliaryMaterialsList
		})
	}
	// 选择合同
	const renderChoose: React.FC<WidgetProps> = props => {
		const { value = '' } = props
		return (
			<div className="select-contract">
				<span style={{ color: value.length ? '#333333' : '#9d9d9d' }}>
					{value.length ? value : '请选择合同'}
				</span>
				<Button onClick={() => setIsModalOpen(true)} type="link">
					选择
				</Button>
			</div>
		)
	}
	// formRender配置
	const schema: Schema = {
		type: 'object',
		column: 24,
		colon: false,
		displayType: 'row',
		labelWidth: 100,
		properties: {
			choseContract: {
				type: 'string',
				title: '选择合同',
				widget: 'renderChoose',
				required: true,
				span: 24,
				fieldCol: 8
			},
			customerName: {
				type: 'string',
				className: 'descript',
				title: '客户名称:',
				widget: 'descriptions',
				span: 8
			},
			consigneeName: {
				type: 'string',
				className: 'descript',
				title: '提货方:',
				widget: 'descriptions',
				span: 8
			},
			receiverName: {
				type: 'string',
				className: 'descript',
				title: '供货方:',
				widget: 'descriptions',
				span: 8
			}
		}
	}
	// 根据报价单id获取受理方、提货方和受理方名称
	const _getObjectsName = async ({ id, quotationId }: { id: number; quotationId: number }) => {
		try {
			const res: { data: { consigneeName: string; customerName: string; receiverName: string } } =
				await getObjectsName({
					id,
					quotationId
				})
			setObjName(res.data)
		} catch (err) {
			console.log('err', err)
		}
	}
	const [tabsType, setTabsType] = useState<string>('1')
	// tabs change回调事件
	const handleTabChange = (key: string) => {
		setTabsType(key)
	}
	const [tableLoading, setTableLoading] = useState<boolean>(false)
	const [tabData, setTabData] = useSetState<{
		totalSelect: number
		totalPrice: string | number
		selectedRows: GoodsList[] | undefined
	}>({
		totalSelect: 0,
		totalPrice: 0,
		selectedRows: []
	})
	const getTableData = (e: {
		totalSelect: number
		totalPrice: string | number
		selectedRows: GoodsList[] | undefined
	}) => {
		console.log(e)
		setTabData({
			totalSelect: e.totalSelect,
			totalPrice: e.totalPrice,
			selectedRows: e.selectedRows
		})
	}
	const IconSettle = () => (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
			<g clipPath="url(#clip0_1534_73288)">
				<path
					d="M7.99998 14.6667C11.6819 14.6667 14.6666 11.6819 14.6666 8C14.6666 4.31809 11.6819 1.33333 7.99998 1.33333C4.31808 1.33333 1.33331 4.31809 1.33331 8C1.33331 11.6819 4.31808 14.6667 7.99998 14.6667Z"
					stroke="white"
					strokeLinejoin="round"
				/>
				<path d="M6 7.33333H10" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M6 9.33333H10" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M8.00275 7.33333V11.3333" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M10 5L8 7L6 5" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
			</g>
			<defs>
				<clipPath id="clip0_1534_73288">
					<rect width="16" height="16" fill="white" />
				</clipPath>
			</defs>
		</svg>
	)
	// 商品信息tab
	const tabItem: { label: string; key: string; children: JSX.Element }[] = [
		{
			label: `标准商品(${goodsNum.standard})`,
			key: '1',
			children: (
				<GoodsTable
					getTableData={getTableData}
					// ref={tableRef}
					tableList={tableList}
					setTableList={setTableList}
					contractId={contractInfo?.id as number}
					contractName={contractInfo?.contractName as string}
					type={tabsType}
					quotationIdList={contractInfo?.orderQuotationForOrderDTOList as QuotationList[]}
					getGoodsNum={(
						standard: number,
						nonstandard: number,
						secondOrder: number,
						specializedTool: number,
						auxiliaryMaterials: number
					) => setGoodsNum({ standard, nonstandard, secondOrder, specializedTool, auxiliaryMaterials })}
				/>
			)
		},
		{
			label: `非标商品(${goodsNum.nonstandard})`,
			key: '2',
			children: (
				<GoodsTable
					getTableData={getTableData}
					tableList={tableList}
					setTableList={setTableList}
					// ref={tableRef}
					contractId={contractInfo?.id as number}
					contractName={contractInfo?.contractName as string}
					type={tabsType}
					quotationIdList={contractInfo?.orderQuotationForOrderDTOList as QuotationList[]}
					getGoodsNum={(
						standard: number,
						nonstandard: number,
						secondOrder: number,
						specializedTool: number,
						auxiliaryMaterials: number
					) => setGoodsNum({ standard, nonstandard, secondOrder, specializedTool, auxiliaryMaterials })}
				/>
			)
		},
		{
			label: `二类商品(${goodsNum.secondOrder})`,
			key: '4',
			children: (
				<GoodsTable
					getTableData={getTableData}
					tableList={tableList}
					setTableList={setTableList}
					// ref={tableRef}
					contractId={contractInfo?.id as number}
					contractName={contractInfo?.contractName as string}
					type={tabsType}
					quotationIdList={contractInfo?.orderQuotationForOrderDTOList as QuotationList[]}
					getGoodsNum={(
						standard: number,
						nonstandard: number,
						secondOrder: number,
						specializedTool: number,
						auxiliaryMaterials: number
					) => setGoodsNum({ standard, nonstandard, secondOrder, specializedTool, auxiliaryMaterials })}
				/>
			)
		},
		{
			label: `专用工具(${goodsNum.specializedTool})`,
			key: '5',
			children: (
				<GoodsTable
					getTableData={getTableData}
					tableList={tableList}
					setTableList={setTableList}
					// ref={tableRef}
					contractId={contractInfo?.id as number}
					contractName={contractInfo?.contractName as string}
					type={tabsType}
					quotationIdList={contractInfo?.orderQuotationForOrderDTOList as QuotationList[]}
					getGoodsNum={(
						standard: number,
						nonstandard: number,
						secondOrder: number,
						specializedTool: number,
						auxiliaryMaterials: number
					) => setGoodsNum({ standard, nonstandard, secondOrder, specializedTool, auxiliaryMaterials })}
				/>
			)
		},
		{
			label: `工程辅材(${goodsNum.auxiliaryMaterials})`,
			key: '6',
			children: (
				<GoodsTable
					getTableData={getTableData}
					tableList={tableList}
					setTableList={setTableList}
					// ref={tableRef}
					contractId={contractInfo?.id as number}
					contractName={contractInfo?.contractName as string}
					type={tabsType}
					quotationIdList={contractInfo?.orderQuotationForOrderDTOList as QuotationList[]}
					getGoodsNum={(
						standard: number,
						nonstandard: number,
						secondOrder: number,
						specializedTool: number,
						auxiliaryMaterials: number
					) => setGoodsNum({ standard, nonstandard, secondOrder, specializedTool, auxiliaryMaterials })}
				/>
			)
		}
	]

	// 无法下单
	const UnableOrder = useMemo(() => {
		return (
			<div className="unable-order">
				<ExclamationCircleOutlined className="unable-order-icon" />
				<div className="unable-order-text">{isOrder.tips}</div>
			</div>
		)
	}, [isOrder.tips])
	const navigate = useNavigate()

	const [btnLoading, setBtnLoading] = useState<boolean>(false)
	const _orderSettleContract = async () => {
		console.log('_orderSettleContract_orderSettleContract', tabData?.selectedRows)

		try {
			setBtnLoading(true)
			let canOrder = true
			const commodityList: CommodityList[] = (tabData?.selectedRows as GoodsList[]).map(item => {
				if (item.commodityTotalQty > item.canOrderNum) {
					canOrder = false
				}
				return {
					priceApplicationNature: item.nature,
					commodityId: item.commodityId,
					commodityTotalQty: item.commodityTotalQty,
					deliveryPeriod: item.deliveryPeriod,
					isCustomize: Boolean(item.isCustom),
					productLine: item.productLineValue,
					quotationId: item.quotationId,
					quotationPriceListId: item.quotationPriceListId,
					priceApplicationId: item.priceApplicationId,
					priceApplicationPriceType: item.priceType,
					commodityPrice: item.price,
					actualPaymentPrice: item.price,
					productionCodeId: item.productionCodeId,
					productionCode: item.productionCode,
					quotationPriceCode: item.quotationPriceCode,
					quotationVersion: item.quotationVersion,
					displayName: item.displayName,
					commoditySpecifications: item.commoditySpecifications
				}
			})
			console.log('commodityList', commodityList)
			if (!canOrder) {
				setBtnLoading(false)
				message.error('请检查商品数量')
				return
			}
			const res: any = await orderSettleContract({
				contractId: contractInfo?.id as number,
				orderType: Number(tabsType),
				placeOrderType: 2,
				contractName: contractInfo?.contractName as string,
				orderSource: 1,
				commodityList
			})
			console.log(res)
			setBtnLoading(false)
			if (!res.data.flag) {
				// 更新可用数量  res.data.orderSettleContractCheckDTOList?.length
				setModal_obj({
					open: true,
					contTxt: {
						title: '合同下单',
						txt: res.data.msg,
						warn: '操作失败，请检查！'
					},
					okButtonProps: {
						value: '确定',
						onClick: () => failHandle(res.data.orderSettleContractCheckDTOList)
					}
				})
				return
			}
			navigate('/order-center/order/create', {
				state: {
					key: res.data.orderSettleKey,
					placeOrderType: 2,
					orderType: Number(tabsType),
					supplierName: res.data.supplierName,
					supplier: res.data.supplier,
					contractId: res.data.contractId,
					consigneeName: res.data.consigneeName,
					consignee: res.data.consignee,
					contractName: res.data.contractName,
					customerArchivesId: res.data.customerArchivesId,
					customerName: res.data.customerName
				}
			})
		} catch (err) {
			console.log('err', err)
			setBtnLoading(false)
		}
	}
	const failHandle = (orderList: FailGoods[]) => {
		if (!orderList?.length) {
			setModal_obj({ open: false })
			return
		}
		let data =
			tabsType === '1'
				? tableList.standardList
				: tabsType === '2'
				? tableList.nonstandardList
				: tableList.secondClassList

		orderList?.map(v => {
			let key = data.findIndex(
				item => v.quotationPriceListId == item.quotationPriceListId && v.quotationId == item.quotationId
			)
			key > -1 && (data[key].canOrderNum = v.canOrderNum)
		})
		let obj: Record<string, string> = {
			'1': 'standardList',
			'2': 'nonstandardList',
			'3': 'secondClassList'
		}
		setTableList({ ...tableList, [obj?.[tabsType]]: data })
		setModal_obj({ open: false })
	}

	return (
		<Template type="link" src="/home/contract" fillers={<NoPermission />}>
			<ScrollBar style={{ height: 'calc(var(--home-height) - 186px)' }}>
				<TitleBar label="合同信息" />
				<div className="contractDta">
					<FormRender ref={formRef} schema={schema} widgets={{ renderChoose }} />
				</div>
				{changFlag ? (
					<Spin spinning={tableLoading}>
						<TitleBar
							label="商品信息"
							style={{ marginTop: '40px', marginBottom: isOrder.canOrder ? 4 : 16 }}
						/>
						{isOrder.canOrder ? (
							<div className="contract-goods-wrapper">
								<Tabs destroyOnHidden activeKey={tabsType} items={tabItem} onChange={handleTabChange} />
							</div>
						) : (
							UnableOrder
						)}
					</Spin>
				) : (
					<></>
				)}
			</ScrollBar>
			{changFlag ? (
				<div
					style={{
						height: '64px',
						display: 'flex',
						justifyContent: 'flex-end',
						alignItems: 'center',
						padding: '18px 16px'
					}}
				>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							color: '#666666',
							fontSize: '14px'
						}}
					>
						已选择 <div style={{ color: '#503FA6' }}>{tabData?.selectedRows?.length}</div> 项 共
						<div style={{ color: '#503FA6' }}>{tabData?.totalSelect}</div> 件
					</div>
					<div
						style={{
							color: '#666',
							fontSize: '14px',
							display: 'flex',
							alignItems: 'center',
							margin: '0 64px'
						}}
					>
						<div
							onClick={() => {
								console.log('tabData?.selectedRows', tabData?.selectedRows)
							}}
						>
							总金额：
						</div>
						<div style={{ display: 'flex', alignItems: 'baseline' }}>
							<div style={{ color: '#F1761C', fontSize: '20px' }}>
								￥{tabData?.totalPrice === '--.--' ? '--.--' : toPrice(Number(tabData?.totalPrice))}
							</div>
							<div>元</div>
						</div>
					</div>
					<Button
						style={{
							width: '120px',
							height: '28px',
							background: ' linear-gradient(101deg,#ffc46b 0%, #ff9d2a 100%)',
							borderRadius: 2,
							color: '#fff',
							fontSize: 12,
							alignItems: 'center',
							borderColor: 'transparent',
							display: 'flex',
							padding: '5px 30px'
						}}
						loading={btnLoading}
						onClick={_orderSettleContract}
						disabled={!tabData?.selectedRows?.length}
					>
						<Icon component={IconSettle} />
						结算
					</Button>
				</div>
			) : (
				<></>
			)}
			{isModalOpen && (
				<ContractModal isModalOpen={isModalOpen} cancel={handleModalClose} confirm={handleConfirm} />
			)}
			<MyModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={360}
				closeButtonProps={{ show: false }}
				{...modal_obj}
			></MyModal>
		</Template>
	)
}
