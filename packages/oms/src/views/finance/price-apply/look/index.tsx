import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { message, Space, Table, Tabs, Tooltip } from '@shared/deps/antd'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { getOrderStatusColor, lodashToFixed, pricePathNameList } from '../components/const'
import modules from './index.module.scss'
import HeadForm from '@/components/header-form'
import { useState, useEffect, useRef, useMemo } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'

import DetailConf from '../components/detailConf'
import ShooseCommodity from '../components/shoose-commodity'
import ModifyRecord from '../components/modify-record'
import {
	associations,
	getContractInfo,
	getContractInfoDetails,
	getDetail,
	getModificationHistory,
	getPriceList,
	getProjectInfoByParam,
	getSummary,
	getPriceApplicationUsage,
	getSummaryContract,
	getPriceListContract,
	getModificationHistoryContract,
	getDetailContract,
	associationsContract,
	getPriceApplicationUsageContract,
	getSummaryContractEstimate,
	getPriceListContractEstimate,
	getModificationHistoryContractEstimate,
	getDetailContractEstimate,
	associationsContractEstimate,
	getPriceApplicationUsageContractEstimate,
	getSummaryEstimate,
	getModificationHistoryEstimate,
	getDetailEstimate,
	associationsEstimate,
	getPriceListEstimate,
	getPriceApplicationUsageEstimate
} from '@/api/finance/price-apply'
import { formatTime, getBtnJurisdiction, getDictInfo, showStringByLength } from '@/utils/common'
import ProjectInformation from '../components/project-information'
import ContractInformation from '../components/contract-information'
import { STRUCTURE } from '@/utils/dict.handler'
import ConstModules from '../components/const.module.scss'
import { Item } from '../components/interface'
import { priceListFormHead } from '@shared/src/views/price-apply/config'
import AdjustPriceRecord from '@/views/approval/finance-price-application/view/adjust-price-record'
import ChangeApplyRecord from "@shared/src/views/price-apply/change-apply-record"
import { ExclamationCircleOutlined } from '@ant-design/icons'

const dict = await getDictInfo(
	`
finance_price_application_scene_type,finance_price_application_status,commodity_attribute,
finance_price_application_modification_type,commodity_product_line_value,order_type,oppty_cross_regional_approval_result,
oppty_project_type,contract_type,contract_terms_type,contract_price_type,contract_payment_collection_condition,
finance_price_application_contract_option,contract_performance_clause_settlement_method,contract_terms_type,
finance_price_application_declaration_type,finance_price_application_resource_category,finance_price_application_contract_record_operation,
oppty_participation_mode,finance_price_application_change_apply_status,finance_price_application_change_apply_change_type,finance_forecast_quotation_scene_type
`,
	false,
	STRUCTURE.OBJECT_MAP
)

export default () => {
	const { state, pathname } = useLocation()
	const navigate = useNavigate()
	const headFormRef = useRef<any>(null)

	const API_CONFIG = {
		'prices/look-estimated-price': {
			contract: {
				summaryFn: getSummaryContractEstimate,
				priceListFn: getPriceListContractEstimate,
				historyFn: getModificationHistoryContractEstimate,
				detailFn: getDetailContractEstimate,
				associationsFn: associationsContractEstimate,
				UsageFn: getPriceApplicationUsageContractEstimate,
			},
			price: {
				summaryFn: getSummaryEstimate,
				priceListFn: getPriceListEstimate,
				historyFn: getModificationHistoryEstimate,
				detailFn: getDetailEstimate,
				associationsFn: associationsEstimate,
				UsageFn: getPriceApplicationUsageEstimate,
			}
		},
		default: {
			contract: {
				summaryFn: getSummaryContract,
				priceListFn: getPriceListContract,
				historyFn: getModificationHistoryContract,
				detailFn: getDetailContract,
				associationsFn: associationsContract,
				UsageFn: getPriceApplicationUsageContract,
			},
			price: {
				summaryFn: getSummary,
				priceListFn: getPriceList,
				historyFn: getModificationHistory,
				detailFn: getDetail,
				associationsFn: associations,
				UsageFn: getPriceApplicationUsage,
			}
		}
	}

	const { summaryFn, priceListFn, historyFn, detailFn, associationsFn, UsageFn } = useMemo(() => {
		const isEstimate = pathname?.includes('prices/look-estimated-price')
		const isContract = state?.tabKey === 'contract'
		const key = isEstimate ? 'prices/look-estimated-price' : 'default'
		const apiSet = API_CONFIG[key]
		return isContract ? apiSet.contract : apiSet.price
	}, [pathname, state?.tabKey])
	// 产品线
	const [productType, setProductType] = useState(1)
	// 选择商品
	const [rowSelect, setRowSelect] = useState<Item[]>([])
	const [loading, setLoading] = useState(false)

	const [summary, setSummary] = useState<any>({})
	// 简要信息
	const detailsInfo = [
		{ name: '价格编号', value: 'priceCode', type: 0 },
		{ name: '所属人', value: 'ownerName', type: 1 },
		{ name: '所属组织', value: 'ownerOrgName', type: 2 },
		{ name: '申请方', value: 'applicantName', type: 2 },
		{ name: '受理方', value: 'receiverCompanyName', type: 2 },
		{ name: '产品线', value: 'productLineValue', type: 3 },
		{ name: '开始时间', value: 'startTime', type: 4 },
		{ name: '结束时间', value: 'endTime', type: 4 }
	]
	// 项目信息
	const [projectDetailState, setProjectDetailState] = useState({})
	// 合同信息
	const [contractDetailState, setContractDetailState] = useState({})
	// 合同履约条款
	const [contractTable, setContractTable] = useState<any>([])
	const tabColumnsOne = useMemoizedFn(() => {
		const colList: any = {
			col_a: [
				{
					title: '序号',
					render: (text: string, record: any, index: number) => <>{index + 1}</>
				}
			],
			col_b: [
				{
					title: '关联订单',
					dataIndex: 'associatedOrderCode',
					render: (text: string) => (text ? text : '--')
				}
			],
			col_c: [
				{
					title: '关联报价单',
					dataIndex: 'associatedQuotationCode'
				}
			],
			col_d: [
				{
					title: '商品型号',
					dataIndex: 'commodityModel',
					render: (text: string, record: Item) => (text ? text : '--')
				},
				{
					title: '商品编码',
					dataIndex: 'commodityCode',
					render: (text: string, record: Item) => (text ? text : '--')
				},
				{
					title: '规格',
					width: '170px',
					render: (text: string, record: any) => {
						const tit = record.propertyPairVOList?.map(
							(i: { propertyName: string; value: string }, index: number) => {
								return record.propertyPairVOList?.[index + 1]
									? `${i.propertyName} : ${i.value},`
									: `${i.propertyName} : ${i.value}`
							}
						)
						return record.propertyPairVOList?.length > 0 ? (
							<Tooltip
								styles={{
									root: {
										minWidth: '300px',
										maxWidth: '450px'
									},
									body: {
										color: '#333'
									}
								}}
								placement="topLeft"
								title={
									<div style={{ padding: '12px' }}>
										<div>{record.displayName}</div>
										<div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}></div>
										<div>{tit}</div>
									</div>
								}
								color="#fff"
							>
								{record.displayName?.length > 12
									? `${record.displayName.slice(0, 12)}...`
									: record.displayName}
							</Tooltip>
						) : (
							'--'
						)
					}
				},
				{
					title: '生产用编码',
					width: '170px',
					dataIndex: 'productionCode',
					render: (text: string, record: Item) => <span >
						<span style={{ marginRight: '6px' }}>{text ? text : '--'}</span>
						{
							pricePathNameList.includes(window?.location?.pathname?.toString() ?? '')
								&& (record.productionScheduleCode && text && record.productionScheduleCode !== record.productionCode) ?
								<span className={modules.productionCodeTooltip} style={{ display: 'inline-block', width: '60px', color: '#F1761C' }}>
									<Tooltip
										title={`原编码: ${record.productionScheduleCode}`}
										color="#ECECEC"
										classNames={{ root: modules.productionCodeTooltip, }}
										styles={{
											body: { color: '#333', width: '300px' },
										}}>
										<ExclamationCircleOutlined color='#F1761C' />
										<span style={{ marginLeft: '4px' }}>已变更</span>
									</Tooltip>
								</span>
								: null
						}
					</span>
				},
				{
					title: '使用订单号',
					dataIndex: 'orderInfoCode'
				},
				{
					title: '订单类型',
					dataIndex: 'orderType',
					render: (text: string) => dict.order_type[text] ?? ''
				},
				{
					title: '使用发货号',
					dataIndex: 'orderDeliveryInfoCode',
					render: (text: string) => (text ? text : '--')
				},
				{
					title: '使用数量',
					dataIndex: 'applicationQuantity'
				},
				{
					title: '使用时间',
					dataIndex: 'useTime',
					render: (text: string) => (text ? formatTime(text) : '')
				}
			],
			col_e: []
		}
		return [
			...colList.col_a,
			...([2, 3].includes(summary.sceneType) ? colList.col_b : colList.col_e),
			...([4].includes(summary.sceneType) ? colList.col_c : colList.col_e),
			...colList.col_d
		]
	})
	const submits = useMemoizedFn((e: { [key: string]: string }) => {
		let list: Item[] = []
		if (!e.code && !e.model && !e.codes) {
			setUsageQuerySelect({ showQuery: false, rowList: [] })
		} else {
			list = tabDatas?.filter(
				(i: any) =>
					(e.model ? i.commodityModel.includes(e.model) : true) &&
					(e.code ? i.commodityCode.includes(e.code) : true) &&
					(e.codes ? i.orderInfoCode.includes(e.codes) : true)
			)
			setUsageQuerySelect({ showQuery: true, rowList: list })
		}
	})
	const resetParamss = useMemoizedFn(() => {
		headFormRef.current?.current.resetFields()
		setUsageQuerySelect({ showQuery: false, rowList: [] })
	})
	const [status, setStatus] = useState(0)
	const [tabDatas, setTabDatas] = useState([])
	const [recordData, setRecordData] = useState([])
	const [detailState, setDetailState] = useSetState<{ [key: string]: string }>({})
	const [querySelect, setQuerySelect] = useState<{ showQuery: boolean; rowList: Item[] }>({
		showQuery: false,
		rowList: []
	})
	const [usageQuerySelect, setUsageQuerySelect] = useState<{ showQuery: boolean; rowList: Item[] }>({
		showQuery: false,
		rowList: []
	})
	const itemsTabs = useMemoizedFn(() => {
		const list = [
			{
				key: '1',
				label: '价格清单',
				children: (
					<div>
						<ShooseCommodity
							dict={dict}
							setRowSelect={setRowSelect}
							rowSelect={rowSelect}
							productType={productType}
							detail={summary}
							status={status}
							querySelect={querySelect}
							setQuerySelect={setQuerySelect}
							loading={loading}
							updatePriceList={updatePriceList}
						/>
					</div>
				)
			},
			{
				key: '2',
				label: '修改记录',
				children: <ModifyRecord recordData={recordData} dict={dict} />
			},
			{
				key: '3',
				label: '详细信息',
				children: <DetailConf detailState={detailState} dict={dict} />
			}
		]
		const list_B = {
			key: '4',
			label: '使用情况',
			children: (
				<div>
					<HeadForm
						schema={priceListFormHead(1)}
						submit={(e: { [key: string]: string }) => {
							submits(e)
						}}
						reset={() => resetParamss()}
						hasDivider={false}
						colon={false}
						ref={headFormRef}
					></HeadForm>
					<Table
						columns={tabColumnsOne()}
						dataSource={usageQuerySelect.showQuery ? usageQuerySelect.rowList : tabDatas}
						rowKey="id"
						pagination={false}
						scroll={{
							x: 1250,
							y: window.innerHeight - Number(['approve'].includes(state?.type) ? 262 : 197)
						}}
					></Table>
				</div>
			)
		}
		const list_C = {
			key: '5',
			label: '项目信息',
			children: <ProjectInformation detailState={projectDetailState} dict={dict} />
		}
		const list_D = {
			key: '6',
			label: '合同信息',
			children: (
				<ContractInformation
					detail={summary}
					detailState={contractDetailState}
					contractTable={contractTable}
					dict={dict}
				/>
			)
		}
		const list_E = {
			key: '7',
			label: '调价记录',
			children: <AdjustPriceRecord type={1} HisPriceId={state?.id} />
		}
		const list_F = {
			key: '8',
			label: '变更记录',
			children: <ChangeApplyRecord isAdmin detail={summary} dict={dict} />
		}
		if (summary.nature === 2) {
			list.splice(1, 1)
		}
		if ([70, 33, 68, 39].includes(status)) {
			list.push(list_B)
		}
		if (summary.projectId || summary.sceneType == 4) {
			list.push(list_C)
		}
		if (summary.contractId || summary.contractOption) {
			list.push(list_D)
		}
		if (summary.nature === 1 && getBtnJurisdiction(`/finance/price-apply/prices/look`) && getBtnJurisdiction(`/finance/price-apply/prices/adjust-price-records`)) {
			list.push(list_E)
		}
		if (summary.nature === 1 && summary.sceneType == 4 && summary.approvalPass) {
			list.push(list_F)
		}
		return list
	})
	const getHeadBtn = useMemoizedFn(() => {
		const keys = {
			1: summary.naturePriceApplicationId && summary.nature === 1,
			2: summary.naturePriceApplicationId && summary.nature === 2,
			3: summary.hasAssociatedApproval
		}
		const values = [
			{
				title: '查看预估价',
				to: 'look-estimated-price',
				type: 'lookEstimatedPrice',
				id: summary.naturePriceApplicationId
			},
			{ title: '查看正式价', to: 'official-price', type: 'officialPrice', id: summary.naturePriceApplicationId },
			{ title: '审批单', to: 'approve', type: 'approve', id: summary.id }
		]
		const fn = Object.values(keys).map((i: boolean, index) => {
			if (i) {
				const { id, type, to, title } = values[index]
				const btn = getBtnJurisdiction(`/finance/price-apply/prices/${to}`) ? (
					<a
						key={index}
						style={{ color: '#503FA6' }}
						onClick={() => {
							navigate(`/finance/price-apply/prices/${to}`, {
								state: {
									id,
									type,
									processInstanceId: summary.processInstanceId
								}
							})
						}}
					>
						{title}
					</a>
				) : (
					<></>
				)
				return btn
			} else {
				return <></>
			}
		})
		return fn
	})
	const updatePriceList = useMemoizedFn(() => {
		setLoading(true)
		priceListFn(state?.id)
			.then(({ data }) => {
				setRowSelect(
					data?.map((i: any) => {
						return {
							...i,
							totalPrice: lodashToFixed(Number(i.applicationUnitPrice) * Number(i.applicationQuantity)),
							totalApproved: lodashToFixed(Number(i.approvedUnitPrice) * Number(i.approvedQuantity)),
							key: i.id,
							orderInfoId: i.orderId ?? null,
							orderInfoCode: i.orderCode ?? null,
							policyPriceId: i.commodityPriceId ?? '',
							policyPriceName: i.commodityPriceName ?? '',
							availablePolicyNum: i.availablePolicyCount ? Number(i.availablePolicyCount) : '',
							numConfig: i.limited ?? '',
							estimatedPrice: i.estimatedUnitPrice
						}
					})
				)
			})
			.finally(() => setLoading(false))
	})

	useEffect(() => {
		// 简要信息
		if (!state?.id) return message.error('价格申请ID为空')
		summaryFn(state?.id).then(res => {
			// 详细信息
			detailFn(state?.id).then(({ data }) => {
				setDetailState(data)
				setSummary({
					...data,
					...res.data,
					// 开始-结束时间//存在于 生效中、已失效、已禁用、已作废
					productLineValue: dict.commodity_product_line_value[res.data.productLineValue] ?? ' ',
					endTime: [70, 33, 68, 39].includes(res.data.status) ? formatTime(res.data.endTime) ?? ' ' : '',
					startTime: [70, 33, 68, 39].includes(res.data.status) ? formatTime(res.data.startTime) ?? ' ' : ''
				})
			})
			setStatus(res.data.status)
			if ([70, 33, 68, 39].includes(res.data.status)) {
				// 使用情况
				UsageFn(state?.id).then(({ data }) => {
					setTabDatas(data)
				})
			}
			if (res.data.projectId) {
				// 项目信息
				getProjectInfoByParam({ id: res.data.projectId }).then(ress => {
					associationsFn(state?.id).then(res_a => {
						setProjectDetailState({
							...ress.data,
							...res_a.data
						})
					})
				})
			}
			if (res.data.contractId) {
				// 合同信息
				getContractInfo(res.data.contractId).then(ress => {
					setContractDetailState(ress.data)
				})
				getContractInfoDetails(res.data.contractId).then(ress => {
					setContractTable(ress.data.performanceClauseList ?? [])
				})
			}
		})
		// 价格清单
		updatePriceList()
		// 修改记录
		historyFn(state?.id).then(({ data }) => {
			setRecordData(data)
		})
	}, [])
	useEffect(() => { }, [status])
	return (
		<>
			<div className={modules.operation} style={{ marginLeft: '16px' }}>
				<div>
					<span className={modules.headName}>
						价格单号 : {`${summary.code ?? ''}`}
						<span>
							{summary.sceneType
								? `(${dict.finance_price_application_scene_type[summary.sceneType] ?? ''})`
								: ''}
						</span>
					</span>
					{summary.nature === 2 && (
						<span style={{ marginLeft: '6px' }} className={ConstModules.estimatedTip}>
							预估
						</span>
					)}
					{summary.status ? (
						<span
							className={modules.status}
							style={{
								background: getOrderStatusColor(summary.status),
								color: '#ffffff',
								margin: '0 10px'
							}}
						>
							{dict.finance_price_application_status[summary.status] ?? ''}
						</span>
					) : null}
					{summary.specialApproval ? (
						<span className={modules.status} style={{ background: '#F1761C', color: '#ffffff' }}>
							特批
						</span>
					) : null}
				</div>
				<Space>{getHeadBtn()}</Space>
			</div>
			<div className={modules.info}>
				{detailsInfo.map((item, index) => {
					const info = (
						<div className={modules.layout} key={index}>
							<span className={modules['info-name']}>{item.name}</span>
							<div style={{ maxWidth: '350px' }} className={modules.value}>
								{[1, 2].includes(item.type)
									? showStringByLength(summary[item.value] ?? '--', item.type == 1 ? 5 : 12)
									: summary[item.value] ?? ''}
							</div>
						</div>
					)
					return item.type === 4 ? (
						[70, 33, 68, 39].includes(status) && summary.nature === 1 ? (
							info
						) : (
							<></>
						)
					) : (
						info
					)
				})}
			</div>
			<div className={modules['details-content']}>
				<Tabs defaultActiveKey="1" items={itemsTabs()}></Tabs>
			</div>
		</>
	)
}
