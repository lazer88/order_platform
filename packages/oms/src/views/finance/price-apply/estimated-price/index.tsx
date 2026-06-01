import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { ModalTypeEnum, lodashToFixed } from '../components/const'
import modules from './index.module.scss'
import ShooseCommodity from '../components/shoose-commodity'
import { useState, useEffect } from '@shared/deps/react'
import { Button, Form, Space, Tabs, message } from '@shared/deps/antd'

import {
	associations,
	editEstimateAward,
	estimateAward,
	getAwardEstimatePriceList,
	getContractInfo,
	getContractInfoDetails,
	getCreateEstimateDetail,
	getCreateEstimateProjectsAssociations,
	getCreateEstimateSummary,
	getDetail,
	getProjectInfoByParam,
	getSummary,
} from '@/api/finance/price-apply'
import DetailConf from '../components/detailConf'
import ProjectInformation from '../components/project-information'
import ContractInformation from '../components/contract-information'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import OperateModal from '../components/operate-modal'
import _ from '@shared/deps/lodash'
import ScrollBar from 'react-custom-scrollbars'
import ConstModules from '../components/const.module.scss'
import { useSelector } from 'react-redux'
import { Item, modalDataType } from '../components/interface'

const dict = await DictHandler(
	`
finance_price_application_status,finance_price_application_scene_type,commodity_product_line_value,
commodity_attribute,finance_price_application_modification_type,oppty_cross_regional_approval_result,
oppty_project_type,contract_type,contract_terms_type,contract_price_type,contract_payment_collection_condition,
finance_price_application_contract_option,contract_performance_clause_settlement_method,contract_terms_type,
finance_price_application_declaration_type,finance_price_application_resource_category,finance_price_application_contract_record_operation,
oppty_participation_mode,
`,
	{ structure: STRUCTURE.OBJECT_MAP }
)

export default () => {
	const { state: HistoryState } = useLocation()
	const HisPriceId = HistoryState?.businessKey ?? HistoryState?.id ?? 0
	const [status, setStatus] = useState(0)
	const [form] = Form.useForm()
	const navigate = useNavigate()
	const { user } = useSelector((store: any) => store.counter)

	const [valInput, setValInput] = useState({
		validityDuration: 0,
		correspondingBusinessDeptld: 0
	})

	const [modalData, setModalData] = useSetState<modalDataType>({
		visible: false,
		operateType: '',
		id: 0,
		failData: { title: '', msg: '', warningMsg: '', table: undefined }
	})
	const [detailState, setDetailState] = useSetState<{ [key: string]: string }>({})
	// 项目信息
	const [projectDetailState, setProjectDetailState] = useState({})
	// 合同信息
	const [contractDetailState, setContractDetailState] = useState({})
	// 合同履约条款
	const [contractTable, setContractTable] = useState<any>([])
	// 产品线
	const [productType, setProductType] = useState(1)
	// 选择商品
	const [rowSelect, setRowSelect] = useState<Item[]>([])
	const [querySelect, setQuerySelect] = useState<{ showQuery: boolean; rowList: Item[] }>({
		showQuery: false,
		rowList: []
	})
	const [loading, setLoading] = useState(false)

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
							// setChooseVisible={setChooseVisible}
							detail={detailState}
							status={status}
							querySelect={querySelect}
							setQuerySelect={setQuerySelect}
							form={form}
						/>
					</div>
				)
			}
		]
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
					detail={detailState}
					detailState={contractDetailState}
					contractTable={contractTable}
					dict={dict}
				/>
			)
		}
		if (detailState.projectId) {
			list.push(list_C)
		}
		if (detailState.contractId) {
			list.push(list_D)
		}
		return list
	})

	const apiType = HistoryState?.type === 'estimatedPrice' ? 'estimatedPrice' : 'default'

	const apiConfig = {
        estimatedPrice: {
			summary: getCreateEstimateSummary,
			detail: getCreateEstimateDetail,
			associations: getCreateEstimateProjectsAssociations,
        },
        default: {
            summary: getSummary,
			detail: getDetail,
			associations: associations,
        }
    }

	const summaryFn = apiConfig[apiType].summary
	const detailFn = apiConfig[apiType].detail
	const associationsFn = apiConfig[apiType].associations

	useEffect(() => {
		// 简要信息
		summaryFn(HisPriceId).then(res => {
			// 详细信息
			detailFn(HisPriceId).then(({ data }) => {
				setDetailState({
					...data,
					...res.data,
					productLineValues: dict.commodity_product_line_value?.[data.productLineValue] ?? ' ',
					createdByName: HistoryState?.type === 'estimatedPrice' ? user.nickname : data.createdByName // 创建人
				})
				setStatus(res.data.status)
			})
			if (res.data.projectId) {
				// 项目信息
				getProjectInfoByParam({ id: res.data.projectId }).then(ress => {
					associationsFn(HisPriceId).then(res_a => {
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
		getAwardEstimatePriceList(HisPriceId).then(({ data }) => {
			const lists: any = {}
			setRowSelect(
				data?.map((i: any) => {
					lists[`${i.id}-${i.productionCodeId || i.commodityId}`] = {
						id: i.id,
						adjustPrice: i.adjustPrice ?? '',
						estimatedPrice: i.estimatedUnitPrice ? i.estimatedUnitPrice : i.applicationUnitPrice
					}
					return {
						...i,
						totalPrice: lodashToFixed(Number(i.applicationUnitPrice) * Number(i.applicationQuantity)),
						totalApproved: lodashToFixed(Number(i.approvedUnitPrice) * Number(i.approvedQuantity)),
						key: `${i.id}-${i.productionCodeId || i.commodityId}`,
						orderInfoId: i.orderId ?? null,
						orderInfoCode: i.orderCode ?? null,
						policyPriceId: i.commodityPriceId ?? '',
						policyPriceName: i.commodityPriceName ?? '',
						availablePolicyNum: i.availablePolicyCount ? Number(i.availablePolicyCount) : '',
						numConfig: i.limited ?? '',
						estimatedPrice: i.estimatedUnitPrice ? i.estimatedUnitPrice : i.applicationUnitPrice
					}
				})
			)
			form?.setFieldsValue(lists)
		})
	}, [])

	useEffect(() => {}, [valInput, rowSelect])
	return (
		<>
			<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 196px)' }}>
				<div className={modules.operation}>
					<span className={modules.headName}>
						价格单号 : {`${status !== 23 ? 'Y' : ''}${detailState.code ?? ''}`}
					</span>
					<span style={{ marginLeft: '6px' }} className={ConstModules.estimatedTip}>
						预估
					</span>
				</div>
				{/* <div className={modules.info}>
					{detailsInfo.map((item, index) => {
						const info = (
							<div className={modules.layout} key={index}>
								<span className={modules['info-name']}>{item.name}</span>
								<div style={{ maxWidth: '350px' }} className={modules.value}>
									{item.len
										? showStringByLength(detailState[item.value], item.len ?? 0)
										: detailState[item.value] ?? ''}
								</div>
							</div>
						)
						return info
					})}
				</div> */}
				<DetailConf setValInput={setValInput} valInput={valInput} detailState={detailState} dict={dict} />
				<div className={modules['details-content']}>
					<Tabs defaultActiveKey="1" items={itemsTabs()}></Tabs>
				</div>

				<OperateModal
					{...modalData}
					onClose={() => {
						setModalData({ visible: false, operateType: '' })
					}}
				/>
			</ScrollBar>
			<div className={modules['bottom-bth']}>
				<Space>
					<Button type="primary" ghost onClick={() => navigate('/finance/price-apply')}>
						取消
					</Button>
					<Button
						type="primary"
						loading={loading}
						onClick={() => {
							setLoading(true)
							if (!valInput.validityDuration) {
								message.error('请填写价格有效期')
							} else {
								form?.validateFields()
									.then(val => {
										const param = {
											id: HisPriceId,
											priceList: rowSelect?.map((i, index) => {
												return {
													id: i.id,
													estimatedUnitPrice: i.estimatedPrice
												}
											}),
											validityDuration: valInput.validityDuration
										}
										const fnSun = () => {
											message.success('预估价格申请单提交成功')
											navigate('/finance/price-apply')
										}
										const fnErr = (err: any) => {
											if (err.response?.data?.popupType == 2 || err.popupType == 2) {
												setModalData({
													visible: true,
													operateType: err.data
														? ModalTypeEnum.OPERATE_FAIL
														: ModalTypeEnum.OPERATE_FAIL_TABLE,
													failData: {
														title: '操作失败',
														type:
															HistoryState?.type === 'estimatedPrice'
																? '授予预估价'
																: '编辑预估价',
														msg: err.response?.data?.msg || err?.msg,
														warningMsg: '',
														table: err.data
															? err.data.map((i: any, index: number) => {
																	return { ...i, id: index }
															  })
															: undefined
													}
												})
											}
										}
										if (HistoryState?.type === 'estimatedPrice') {
											estimateAward(param)
												.then(res => {
													fnSun()
												})
												.catch(err => {
													fnErr(err)
												})
												.finally(() => {
													setLoading(false)
												})
										}
										if (HistoryState?.type === 'editEstimatedPrice') {
											editEstimateAward(param)
												.then(res => {
													fnSun()
												})
												.catch(err => {
													fnErr(err)
												})
												.finally(() => {
													setLoading(false)
												})
										}
									})
									.catch(val => {
										message.error('请填写价格清单')
										setLoading(false)
									})
							}
						}}
					>
						提交
					</Button>
				</Space>
			</div>
		</>
	)
}
