import { useEffect, useState, useRef, useContext, useMemo } from '@shared/deps/react'
import { Button, message, Space, Spin } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import FormRender, { FormInstance } from '@/components/form-render'
import { queryTaskFormFieldPermission } from '@/api/order-management/order/approve'
import modules from './index.module.scss'
import { AContext } from '../../../components/approval'
import { useBoolean } from '@/hooks'
import type { FCP as AFCP } from '@/components/approval'
import ResultModal, { ModuleProps } from '../../../components/result-modal'
import { FormDetail } from '../../../components/form-detail'
import {
	consultFormConfig,
	getConsultColumns,
	getProjectColumns,
	procureColumns,
	procureFormConfig,
	goodsColumns,
	productFormConfig,
	productColumns,
	productModelColumns,
	replyColumns,
	replyFormConfig,
	technologyFormConfig,
	technologylColumns,
	pricingFormConfig,
	pricingColumns,
	DeliveryCycleTxt,
	areAllPropertiesEmpty
} from './config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { SetState } from '@shared/deps/ahooks'
import { MyDrawerProps, TShowType } from '../interface'
import ProductType from '../../../components/product-type'
import SparePartsCommodity from '../../../components/spare-parts-commodity'
import {
	consultApprove,
	getConsultDetailById,
	getProjectDetailById,
	viewConsultDetail,
	getReferDetailFuture,
	listSpareMaterialForConsult
} from '@/api/consult/order'
import dayjs from '@shared/deps/dayjs'
import { ConsultData, IOpptyPermissionKeyRes, TModelOrlData, TPricingReplies } from './interface'
import pricingRepliesDom from './pricingReplies'
import Detail from '.'
import { checkModelForConsultOrder } from '@/api/consult/technical'
import TransferModal from '@shared/src/views/consult-technology/other-technology/detail/components/transfer-modal'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import { CommodityItem } from '../../../components/spare-parts-commodity/config'
import { validateSparePartsMaterialFullAllocation } from '../../../components/spare-parts-commodity/utils'
import {
	REPLY_TYPE,
	computeEditPermission,
	buildDeliveryReply,
	validatePricingReplies,
	buildPricingReplies,
	buildSparePartsCommodityList,
	createFormWatch,
	parseDeliveryReplyForForm,
	parseSparePartsForForm
} from './util'
interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
	setDrawerConfig: SetState<MyDrawerProps>
	state: TShowType
	getPageList: () => void
	source?: string
}
const keys = `consult_commodity_unit,`
const dict = await DictHandler(keys, {
	structure: STRUCTURE.OBJECT_MAP
})
export default function index(props: Partial<PContextProps>) {
	const { onUpdateConfig, setDrawerConfig, state, getPageList, source } = props
	const { showType, apiFn } = state ?? {}
	const [loading, setLoading] = useBoolean(false)
	const replyForm = useRef<FormInstance>(null)
	const consultForm = useRef<FormInstance>(null)
	const technologyForm = useRef<FormInstance>(null)
	const pricingForm = useRef<FormInstance>(null)
	const procureForm = useRef<FormInstance>(null)
	const productForm = useRef<FormInstance>(null)
	const [spinning, setSpinning] = useBoolean(false)
	const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})

	const [modelOrlData, setModelOrlData] = useSetState<TModelOrlData>({
		applicationModel: {},
		referenceModel: {},
		submitApplicationModelErr: void 0,
		canSubmitReferenceModel: false
	})
	// 审批 和查看的弹窗配置
	const [drawerConfig, setHistoryDrawerConfig] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批 34是盾安的查看和审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1400
	})
	const { toggle, onAsyncInit, onParamsHandler, onCancel, onSetApprovalState, taskKey, allowTransfer, taskId } =
		useContext(AContext)

	const [consultDetail, setConsultDetail] = useState<ConsultData>() // 咨询信息详细
	const [projectDetail, setProjectDetail] = useState({}) //项目信息
	const [lastProductTypeVal, setLastProductTypeVal] = useState<string | undefined>('')
	const [transferModal, setTransferModal] = useSetState<ModuleProps>({
		open: false
	})
	const [deliveryCycleEdit, setDeliveryCycleEdit] = useSetState<{ edit: boolean; isError: boolean; value?: number }>({
		edit: false,
		isError: false,
		value: void 0
	})
	const [permissionKey, setPermissionKey] = useState<IOpptyPermissionKeyRes>({
		visibleFieldTags: [],
		editableFieldTags: []
	}) //列表字段不可查看和不可编辑权限
	// 厂内是否可以接单
	const [satisfyReceiveCondition, setSatisfyReceiveCondition] = useState<number | undefined>(undefined)
	let showWarnList = true
	// 备品备件 查看展开收起
	const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([1])

	const toggleExpand = useMemoizedFn((record: CommodityItem) => {
		const isExpanded = expandedRowKeys.includes(record.key)
		if (isExpanded) {
			setExpandedRowKeys(expandedRowKeys.filter(k => k !== record.key))
		} else {
			setExpandedRowKeys([...expandedRowKeys, record.key])
		}
	})
	useEffect(() => {
		setSpinning.on()
		if (state?.id && state?.processInstanceId && toggle) {
			setSpinning.off()
			toggle?.()
			onAsyncInit?.()
				.then(res => {
					if (state.showType != 'see') {
						queryTaskFormFieldPermission({
							processInstanceId: state?.processInstanceId,
							taskKey: res?.taskKey
						}).then(({ data }) => {
							setPermissionKey(data)
							// const { invisibleFieldTags, uneditableFieldTags } = data
							// // 审批人没有审批权限 不出现
							// if (uneditableFieldTags.includes('appointDeliverBaseList')) {
							// 	setIsEdit(false)
							// }
						})
					}
					getConsultDetail(res)
				})
				.finally(toggle)
		} else if (state?.id) {
			getConsultDetail()
		}
	}, [state?.id])

	useEffect(() => {
		// onUpdateConfig存在就是审批
		if (onUpdateConfig && setDrawerConfig) {
			if (showType == 'see') {
				onUpdateConfig({
					footer:
						state?.status === 124 ? (
							void 0
						) : (
							<Space className={modules['flex-end']}>
								<Button type="primary" onClick={() => setDrawerConfig({ open: false })}>
									关闭
								</Button>
							</Space>
						),
					okButtonProps: void 0,
					cancelButtonProps: void 0
				})
			} else {
				onUpdateConfig({
					footer: (
						<Space className={modules['flex-end']} size={16}>
							<Button type="primary" ghost onClick={() => setDrawerConfig({ open: false })}>
								取消
							</Button>
							{allowTransfer && (
								<Button
									type="primary"
									loading={loading}
									onClick={() =>
										setTransferModal({
											open: true
										})
									}
								>
									转审
								</Button>
							)}
							<Button type="primary" onClick={onSubmit} loading={loading}>
								提交
							</Button>
						</Space>
					),
					okButtonProps: void 0,
					cancelButtonProps: void 0
				})
			}
		}
	}, [onUpdateConfig, setDrawerConfig, deliveryCycleEdit.edit, consultDetail, loading])
	useEffect(() => {
		if (modelOrlData.referenceModel?.label) {
			consultForm?.current?.setValues({
				referenceModelMaterialCode:
					modelOrlData.referenceModel?.productionCode || modelOrlData.referenceModel?.commodityCode,
				series: modelOrlData.referenceModel?.series
			})
		}
		consultForm?.current?.setSchemaByPath('referenceModelMaterialCode', {
			readOnly: !!modelOrlData.referenceModel?.label
		})
	}, [modelOrlData])
	// 检测是否有权限查看
	const checkEditPermission = useMemo(
		() => computeEditPermission(consultDetail, permissionKey, showType),
		[permissionKey, taskKey, consultDetail]
	)

	const onSubmit = useMemoizedFn(async () => {
		onParamsHandler?.().then(async params => {
			let obj: any = {
				...params,
				id: state?.id,
				actTaskHandleDTO: { ...params }
			}
			if (params.actionType == 1) {
				if (deliveryCycleEdit.edit) {
					message.warning('请完成交货周期(接单日到发货日)的填写')
					return
				}
				const consultRes = await consultForm?.current?.validateFields()
				await replyForm?.current?.validateFields()
				const technologyRes = await technologyForm?.current?.validateFields()
				const pricingRes = await pricingForm?.current?.validateFields()
				const procureRes = await procureForm?.current?.validateFields()
				const productRes = await productForm?.current?.validateFields()

				if (consultRes) {
					// 构建 deliveryReply，内部已处理交货周期权限
					obj.deliveryReply = buildDeliveryReply({
						consultRes,
						modelOrlData,
						consultDetail,
						checkEditPermission,
						deliveryCycleEdit
					})
					obj.technicalReply = {
						satisfyReceiveCondition: consultRes.satisfyReceiveCondition,
						dissatisfyConditionDescription: consultRes.dissatisfyConditionDescription,
						consultOrderDeliveryId: state?.id,
						id: consultDetail?.technicalReply?.id
					}

					// 备品备件校验与构建
					if (consultDetail?.templateType === 4) {
						if (
							checkEditPermission[REPLY_TYPE.DELIVERYREPLY]?.sparePartsCommodityList?.edit &&
							consultRes?.sparePartsCommodityList?.[0]?.hasMaterial
						) {
							const materialAllocationErr = validateSparePartsMaterialFullAllocation(
								consultDetail?.materialVOList,
								consultRes?.sparePartsCommodityList
							)
							if (materialAllocationErr) {
								consultForm?.current?.setErrorFields([
									{ name: 'sparePartsCommodityList', error: [materialAllocationErr] }
								])
								message.warning(materialAllocationErr)
								return
							}
						}
						obj.sparePartsCommodityList = buildSparePartsCommodityList(
							consultRes?.sparePartsCommodityList,
							consultDetail?.id,
							dict?.consult_commodity_unit
						)
					}

					// 标准机类型时校验申请型号
					if (obj.deliveryReply?.productType == 1) {
						let { data } = await checkModelForConsultOrder({ model: obj.deliveryReply?.applicationModel })
						if (!data) {
							consultForm?.current?.setErrorFields([
								{ name: 'applicationModel', error: ['商品未上架，请修改产品类型为衍生机或者全新开发'] }
							])
							setModelOrlData({
								submitApplicationModelErr: '商品未上架，请修改产品类型为衍生机或者全新开发'
							})
							return
						}
					}
				}

				// 核价物料校验
				if (pricingRes) {
					const { pricingReplies }: { pricingReplies: TPricingReplies[] } = pricingRes?.pricingReplies ?? {}
					const pricingErr = validatePricingReplies(pricingRes, consultRes?.satisfyReceiveCondition)

					if (!pricingErr) {
						obj.pricingReplies = buildPricingReplies(pricingReplies, state?.id)
						// 如果有报废警告，二次弹窗确认
						if (
							obj.pricingReplies.findIndex((v: { warningMsg: any }) => v.warningMsg) > -1 &&
							showWarnList
						) {
							setResultModalConfig({
								title: '审批确认',
								open: true,
								contTxt: {
									title: '审批订单执行',
									txt: `以下生产用编码已报废，`,
									warn: '请确认，是否继续？',
									columns: [
										{
											width: 70,
											title: '序号',
											dataIndex: 'index',
											render: (value, record, index) => index + 1
										},
										{ title: '生产用编码', dataIndex: 'code' },
										{ title: '型号/名称', dataIndex: 'modelOrName' }
									],
									list: obj.pricingReplies.filter((v: { warningMsg: any }) => v.warningMsg)
								}
							})
							return
						}
					} else {
						pricingForm?.current?.setErrorFields([{ name: 'pricingReplies', error: [pricingErr] }])
						message.warning(pricingErr)
						return
					}
				}
				if (technologyRes) {
					obj.technicalReply = {
						...technologyRes,
						...obj.technicalReply,
						consultOrderDeliveryId: state?.id,
						id: consultDetail?.technicalReply?.id
					}
				}
				if (procureRes) {
					obj.procurementReply = {
						...procureRes,
						consultOrderDeliveryId: state?.id,
						id: consultDetail?.procurementReply?.id
					}
				}
				if (productRes) {
					obj.productionReply = {
						...productRes,
						consultOrderDeliveryId: state?.id,
						id: consultDetail?.productionReply?.id
					}
				}
			}

			onSetApprovalState?.({ submit: true })
			setLoading.on()
			consultApprove(obj)
				.then(() => {
					message.success('审批成功')
					setDrawerConfig && setDrawerConfig({ open: false })
					getPageList && getPageList()
				})
				.catch(error => {
					error?.response?.data?.msg && message.error(error?.response?.data?.msg)
					error?.msg && message.error(error?.msg)
				})
				.finally(() => setLoading.off())
		})
	})
	/* 获取咨询单详情 */
	const getConsultDetail = useMemoizedFn(async (processParams?: any) => {
		try {
			setSpinning.on()
			let res: any
			if (showType == 'see') {
				res =
					source == 'price'
						? await getReferDetailFuture({ consultId: state?.id, consultType: state?.consultType })
						: await viewConsultDetail({ consultId: state?.id })
			} else {
				let fn = apiFn ? apiFn : getConsultDetailById
				res = await fn({
					consultId: state?.id,
					processInstanceId: processParams?.processInstanceId,
					taskKey: processParams?.taskKey
				})
			}

			// 备品备件模板：处理物料清单可打包数量
			if (res.data.templateType == 4) {
				try {
					let { data: availablePackQuantityList } = res.data?.materialVOList?.[0]?.financeQuotationItemId
						? await listSpareMaterialForConsult({
								quotationId: res.data?.materialVOList?.[0]?.financeQuotationItemId
						  })
						: { data: [] }
					res.data._availablePackQuantityList = availablePackQuantityList
					res.data.materialVOList = res.data.materialVOList?.map(
						(val: { financeQuotationPriceListId: any }) => ({
							...val,
							availablePackQuantity: availablePackQuantityList?.find(
								(v: { id: any }) => v?.id == val?.financeQuotationPriceListId
							)?.availablePackQuantity
						})
					)
					if (res.data?.historyDeliveryDetail?.materialVOList?.length) {
						res.data.historyDeliveryDetail.materialVOList =
							res.data.historyDeliveryDetail.materialVOList.map((item: any) => ({
								...item,
								availablePackQuantity: availablePackQuantityList?.find(
									(v: { id: any }) => v?.id == item?.financeQuotationPriceListId
								)?.availablePackQuantity
							}))
					}
				} catch (error) {}
			}
			console.log('res', res)

			setConsultDetail({ ...res.data })
			setLastProductTypeVal(res?.data?.deliveryReply?.productType?.toString())
			setDeliveryCycleEdit({ value: res?.data?.deliveryReply?.deliveryCycle })

			// 获取项目详情
			let res2: any = await getProjectDetailById({ id: res?.data?.opptyProjectId })
			setProjectDetail({ ...res2.data, engineeringDescription: res.data.engineeringDescription })
			setSpinning.off()

			const {
				deliveryReply,
				technicalReply,
				procurementReply,
				productionReply,
				pricingReplies,
				partsCommodityVOList
			} = res.data

			if (technicalReply) {
				setSatisfyReceiveCondition(
					technicalReply?.satisfyReceiveCondition === null ? 1 : technicalReply?.satisfyReceiveCondition
				)
			}

			// 审批时回填表单数据
			if (state?.processInstanceId && state.showType == 'approval') {
				const parsed = parseDeliveryReplyForForm(deliveryReply)
				console.log('parsed', parsed);
				
				setModelOrlData({
					referenceModel: parsed.referenceModel,
					applicationModel: parsed.applicationModel,
					submitApplicationModelErr: void 0,
					canSubmitReferenceModel: true
				})

				// 回填咨询表单
				
				consultForm?.current?.setValues({
					...parsed.consultFormValues,
					satisfyReceiveCondition:
						technicalReply?.satisfyReceiveCondition === null ? 1 : technicalReply?.satisfyReceiveCondition,
					dissatisfyConditionDescription: technicalReply?.dissatisfyConditionDescription,
					sparePartsCommodityList: parseSparePartsForForm(partsCommodityVOList, dict,res.data.status===90)
				})

				// 回填答复信息
				replyForm?.current?.setValues({
					financialQuotation: deliveryReply?.financialQuotation || '待报价',
					deliveryCycle: deliveryReply?.deliveryCycle || '待回复'
				})

				// 回填核价物料
				pricingForm?.current?.setValues({
					pricingReplies: {
						pricingReplies: pricingReplies
							?.sort((a: { type: number }, b: { type: number }) => {
								if (a?.type?.toString() === '3') return -1
								if (b?.type?.toString() === '3') return 1
								return 0
							})
							?.map((v: any, index: number) => ({
								...v,
								type: v.type.toString(),
								model: v.modelOrName,
								key: (index + 1).toString()
							})),
						editingKey: '修改'
					}
				})

				technologyForm?.current?.setValues({ ...technicalReply })
				procureForm?.current?.setValues({ ...procurementReply })
				productForm?.current?.setValues({ ...productionReply })
			}
		} catch (error) {
			setSpinning.off()
		}
	})

	// 表单 watch 联动（使用工具函数创建）
	const watch = useMemo(
		() =>
			createFormWatch(
				consultDetail,
				setConsultDetail,
				setSatisfyReceiveCondition,
				setLastProductTypeVal,
				setResultModalConfig,
				setModelOrlData,
				modelOrlData,
				consultForm,
				lastProductTypeVal
			),
		[consultDetail, modelOrlData, lastProductTypeVal]
	)
	//   产品选型描述组件
	const productModelDom = useMemoizedFn(() => {
		if (!consultDetail?.deliveryReply) return ''
		return consultDetail?.sourceType == 1 ? (
			<>
				<TitleBar label="产品选型信息"></TitleBar>
				<FormDetail
					columns={[
						...productModelColumns(
							checkEditPermission,
							REPLY_TYPE.DELIVERYREPLY,
							toggleExpand,
							satisfyReceiveCondition,
							showType,
							consultDetail?.templateType,
							expandedRowKeys,
							setExpandedRowKeys
						),
						...replyColumns(
							checkEditPermission[REPLY_TYPE.DELIVERYREPLY],
							setDeliveryCycleEdit,
							deliveryCycleEdit,
							showType
						)
					]}
					// labelStyle={{ width: consultDetail?.deliveryReply?.deliveryCycle !== void 0 ? '140px' : '130px' }}
					labelStyle={{ width: '140px' }}
					datas={{
						...consultDetail?.deliveryReply,
						satisfyReceiveCondition: consultDetail?.technicalReply?.satisfyReceiveCondition,
						dissatisfyConditionDescription: consultDetail?.technicalReply?.dissatisfyConditionDescription,
						sparePartsCommodityList: consultDetail?.partsCommodityVOList
					}}
				></FormDetail>
				<div style={{ marginBottom: '45px' }}></div>
			</>
		) : (
			<>
				<TitleBar label="产品选型信息"></TitleBar>
				<FormDetail
					columns={productModelColumns(
						checkEditPermission,
						REPLY_TYPE.DELIVERYREPLY,
						toggleExpand,
						satisfyReceiveCondition,
						showType,
						consultDetail?.templateType,
						expandedRowKeys,
						setExpandedRowKeys
					)}
					labelStyle={{ width: '140px' }}
					datas={{
						...consultDetail?.deliveryReply,
						satisfyReceiveCondition: consultDetail?.technicalReply?.satisfyReceiveCondition,
						dissatisfyConditionDescription: consultDetail?.technicalReply?.dissatisfyConditionDescription,
						sparePartsCommodityList: consultDetail?.partsCommodityVOList
					}}
				></FormDetail>
				<div style={{ marginBottom: '45px' }}></div>
				<TitleBar label="答复内容"></TitleBar>
				<FormDetail
					columns={replyColumns(
						checkEditPermission[REPLY_TYPE.DELIVERYREPLY],
						setDeliveryCycleEdit,
						deliveryCycleEdit,
						showType
					)}
					labelStyle={{ width: '140px' }}
					datas={consultDetail?.deliveryReply}
				></FormDetail>
				<div style={{ marginBottom: '45px' }}></div>
			</>
		)
	})
	const seatDom = () => {
		return <></>
	}
	return (
		<Spin spinning={spinning} style={{ marginBottom: '48px', position: 'relative' }}>
			<div className={modules.boaseData}>
				<Space size={32}>
					<div className={modules['boaseData-tit']}>
						<span>咨询子单号：</span>
						<i>{consultDetail?.itemCode}</i>
					</div>
					<div className={modules['boaseData-tit']}>
						<span>咨询单号：</span>
						<i>{consultDetail?.code}</i>
					</div>
				</Space>
				<div className={modules['boaseData-cont']}>
					<div className={modules['boaseData-cont-item']}>
						<span>申请人</span>
						<i>{consultDetail?.applicationPerson}</i>
					</div>
					<em></em>
					<div className={modules['boaseData-cont-item']}>
						<span>申请人联系电话</span>
						<i>{consultDetail?.applicationPersonPhone}</i>
					</div>
					<em></em>
					<div className={modules['boaseData-cont-item']}>
						<span>申请时间</span>
						<i>
							{consultDetail?.applicationTime
								? dayjs(consultDetail?.applicationTime).format('YYYY-MM-DD HH:mm:ss')
								: ''}
						</i>
					</div>
				</div>
			</div>
			<TitleBar label="项目信息"></TitleBar>
			<FormDetail
				columns={getProjectColumns()}
				labelStyle={{ width: '156px' }}
				datas={projectDetail}
			></FormDetail>
			<div style={{ marginBottom: '45px' }}></div>
			<div style={{ display: 'flex', gap: '20px' }}>
				<div style={{ flex: 1 }}>
					<TitleBar label="咨询信息"></TitleBar>
					<div className={modules.card} style={{ marginBottom: '45px' }}>
						<TitleBar label="产品信息"></TitleBar>
						<FormDetail
							columns={goodsColumns(consultDetail)}
							labelStyle={{ width: '140px' }}
							datas={consultDetail}
						></FormDetail>
						<div style={{ marginBottom: '45px' }}></div>
						<TitleBar label="咨询内容"></TitleBar>
						<FormDetail
							columns={getConsultColumns(consultDetail)}
							labelStyle={{ width: '140px' }}
							datas={consultDetail}
						></FormDetail>
						<div style={{ marginBottom: '45px' }}></div>
					</div>
				</div>
				{consultDetail?.historyDeliveryDetail ? (
					<div style={{ flex: 1 }}>
						<div
							style={{
								display: 'flex',
								justifyContent: 'space-between',
								alignContent: 'center'
							}}
						>
							<TitleBar label="历史咨询信息"></TitleBar>
							<div style={{ color: '#999', fontWeight: 'bold' }}>
								咨询子单号：
								<span
									onClick={() => {
										setHistoryDrawerConfig({
											open: true,
											type: 1,
											state: {
												id: consultDetail?.historyDeliveryDetail?.id ?? 0,
												showType: 'see',
												consultType: consultDetail?.historyDeliveryDetail?.consultType,
												status: consultDetail?.historyDeliveryDetail?.status
											},
											statusActionList: ['查看'],
											footer: void 0
										})
									}}
									style={{ color: '#503FA6', cursor: 'pointer', fontWeight: '500' }}
								>
									{consultDetail?.historyDeliveryDetail?.itemCode}
								</span>
							</div>
						</div>
						<div className={modules.card}>
							<TitleBar label="产品信息"></TitleBar>
							<FormDetail
								columns={goodsColumns(consultDetail)}
								labelStyle={{ width: '140px' }}
								datas={consultDetail?.historyDeliveryDetail}
							></FormDetail>
							<div style={{ marginBottom: '45px' }}></div>
							<TitleBar label="咨询内容"></TitleBar>
							<FormDetail
								columns={getConsultColumns(consultDetail)}
								labelStyle={{ width: '140px' }}
								datas={consultDetail?.historyDeliveryDetail}
							></FormDetail>
							<div style={{ marginBottom: '45px' }}></div>
						</div>
					</div>
				) : (
					<></>
				)}
			</div>

			<TitleBar label="答复信息"></TitleBar>
			<div className={modules.card}>
				{/* 接单和查看都只能看信息，其中查看 */}
				{state?.showType == 'receive' || (state?.showType == 'see' && !state?.processInstanceId) ? (
					productModelDom()
				) : (
					<div>
						{/* 审批弹窗的产品选型信息 */}
						{consultDetail?.sourceType == 1 ? (
							<div>
								{/* 如果是审批，且当前字段需要编辑，就用formRender组件 */}
								{state?.showType == 'approval' &&
								Object.values(checkEditPermission[REPLY_TYPE.DELIVERYREPLY]).findIndex(
									v => v.edit && v?.name != 'deliveryCycle' && v?.name != 'sparePartsCommodityList'
								) > -1 ? (
									<>
										<TitleBar label="产品选型信息"></TitleBar>
										<FormRender
											ref={consultForm}
											schema={consultFormConfig(
												checkEditPermission,
												REPLY_TYPE.DELIVERYREPLY,
												satisfyReceiveCondition,
												setModelOrlData,
												modelOrlData,
												consultDetail
											)}
											widgets={{ ProductType, seatDom, SparePartsCommodity }}
											watch={watch}
										></FormRender>
										{satisfyReceiveCondition ? (
											<FormRender
												ref={replyForm}
												disabled
												schema={replyFormConfig(
													checkEditPermission,
													REPLY_TYPE.DELIVERYREPLY,
													consultDetail
												)}
												widgets={{ DeliveryCycleTxt }}
												watch={watch}
											></FormRender>
										) : (
											<></>
										)}

										<div style={{ marginBottom: '45px' }}></div>
									</>
								) : (
									productModelDom()
								)}
							</div>
						) : (
							<div>
								{state?.showType == 'approval' &&
								Object.values(checkEditPermission[REPLY_TYPE.DELIVERYREPLY]).findIndex(
									v => v.edit && v?.name != 'deliveryCycle' && v?.name != 'sparePartsCommodityList'
								) > -1 ? (
									<>
										<TitleBar label="产品选型信息"></TitleBar>
										<FormRender
											ref={consultForm}
											schema={consultFormConfig(
												checkEditPermission,
												REPLY_TYPE.DELIVERYREPLY,
												satisfyReceiveCondition,
												setModelOrlData,
												modelOrlData,
												consultDetail
											)}
											widgets={{ ProductType, seatDom, SparePartsCommodity }}
											watch={watch}
										></FormRender>
										<div style={{ marginBottom: '45px' }}></div>
										{satisfyReceiveCondition ? (
											<>
												<TitleBar label="答复内容"></TitleBar>
												<FormRender
													ref={replyForm}
													schema={replyFormConfig(
														checkEditPermission,
														REPLY_TYPE.DELIVERYREPLY,
														consultDetail
													)}
													widgets={{ DeliveryCycleTxt }}
													watch={watch}
												></FormRender>
												<div style={{ marginBottom: '45px' }}></div>
											</>
										) : (
											<></>
										)}
									</>
								) : (
									productModelDom()
								)}
							</div>
						)}
						{state?.showType == 'approval' &&
						Object.values(checkEditPermission.technicalReply).findIndex(v => v.edit) > -1 &&
						Boolean(satisfyReceiveCondition) ? (
							<>
								<TitleBar label="货期信息-技术信息"></TitleBar>
								<FormRender
									ref={technologyForm}
									schema={technologyFormConfig(
										checkEditPermission,
										REPLY_TYPE.TECHNICALREPLY,
										consultDetail,
										satisfyReceiveCondition
									)}
									watch={watch}
								></FormRender>
								<div style={{ marginBottom: '45px' }}></div>
							</>
						) : (
							// 查看时候，详情接口有对应数据才显示模块，且如果有审批id，要根据权限显示对应字段
							<>
								{consultDetail?.[REPLY_TYPE.TECHNICALREPLY] &&
									Boolean(consultDetail?.[REPLY_TYPE.TECHNICALREPLY]?.longTermDevCycle) &&
									Boolean(satisfyReceiveCondition) && (
										<>
											<TitleBar label="货期信息-技术信息"></TitleBar>
											<FormDetail
												columns={technologylColumns(
													checkEditPermission[REPLY_TYPE.TECHNICALREPLY],
													consultDetail,
													showType
												)}
												labelStyle={{ width: '140px' }}
												datas={consultDetail?.[REPLY_TYPE.TECHNICALREPLY]}
											></FormDetail>
											<div style={{ marginBottom: '45px' }}></div>
										</>
									)}
							</>
						)}
						{consultDetail?.consultType == 4 ? (
							state?.showType == 'approval' &&
							Object.values(checkEditPermission.pricingReplies).findIndex(v => v.edit) > -1 ? (
								<>
									<TitleBar label="货期信息-核价物料信息"></TitleBar>
									<FormRender
										ref={pricingForm}
										schema={pricingFormConfig(
											checkEditPermission,
											REPLY_TYPE.PRICINGREPLIES,
											satisfyReceiveCondition
										)}
										widgets={{ pricingRepliesDom }}
									></FormRender>
									<div style={{ marginBottom: '45px' }}></div>
								</>
							) : (
								// 查看时候，详情接口有对应数据才显示模块，且如果有审批id，要根据权限显示对应字段
								<>
									{!areAllPropertiesEmpty(consultDetail?.[REPLY_TYPE.PRICINGREPLIES]) &&
										checkEditPermission[REPLY_TYPE.PRICINGREPLIES]?.['pricingReplies']?.check && (
											<>
												<TitleBar label="货期信息-核价物料信息"></TitleBar>
												<FormDetail
													columns={pricingColumns(
														checkEditPermission[REPLY_TYPE.PRICINGREPLIES],
														consultDetail
													)}
													labelStyle={{ width: '0px' }}
													valueStyle={{ maxWidth: '100%' }}
													datas={consultDetail}
												></FormDetail>
												<div style={{ marginBottom: '45px' }}></div>
											</>
										)}
								</>
							)
						) : (
							''
						)}

						{state?.showType == 'approval' &&
						Object.values(checkEditPermission.procurementReply).findIndex(v => v.edit) > -1 ? (
							<>
								<TitleBar label="货期信息-采购信息"></TitleBar>
								<FormRender
									ref={procureForm}
									schema={procureFormConfig(
										checkEditPermission,
										REPLY_TYPE.PROCUREMENTREPLY,
										consultDetail?.templateType
									)}
								></FormRender>
								<div style={{ marginBottom: '45px' }}></div>
							</>
						) : (
							<>
								{!areAllPropertiesEmpty(consultDetail?.[REPLY_TYPE.PROCUREMENTREPLY]) && (
									<>
										<TitleBar label="货期信息-采购信息"></TitleBar>
										<FormDetail
											labelStyle={{ width: '140px' }}
											columns={procureColumns(
												checkEditPermission[REPLY_TYPE.PROCUREMENTREPLY],
												consultDetail
											)}
											datas={consultDetail?.[REPLY_TYPE.PROCUREMENTREPLY]}
										></FormDetail>
										<div style={{ marginBottom: '45px' }}></div>
									</>
								)}
							</>
						)}
						{state?.showType == 'approval' &&
						Object.values(checkEditPermission.productionReply).findIndex(v => v.edit) > -1 ? (
							<>
								<TitleBar label="货期信息-生产信息"></TitleBar>
								<FormRender
									ref={productForm}
									watch={watch}
									schema={productFormConfig(
										checkEditPermission,
										REPLY_TYPE.PRODUCTIONREPLY,
										consultDetail
									)}
								></FormRender>
								<div style={{ marginBottom: '45px' }}></div>
							</>
						) : (
							<>
								{!areAllPropertiesEmpty(consultDetail?.[REPLY_TYPE.PRODUCTIONREPLY]) && (
									<>
										<TitleBar label="货期信息-生产信息"></TitleBar>
										<FormDetail
											columns={productColumns(
												checkEditPermission[REPLY_TYPE.PRODUCTIONREPLY],
												consultDetail
											)}
											labelStyle={{ width: '140px' }}
											datas={consultDetail?.[REPLY_TYPE.PRODUCTIONREPLY]}
										></FormDetail>
										<div style={{ marginBottom: '45px' }}></div>
									</>
								)}
							</>
						)}
					</div>
				)}
			</div>
			<TransferModal
				width={600}
				{...transferModal}
				onCancel={() => setTransferModal({ open: false })}
				closeDrawer={() => {
					setDrawerConfig && setDrawerConfig({ open: false })
					getPageList && getPageList()
				}}
				taskId={taskId ?? ''}
			></TransferModal>
			<ResultModal
				{...resultModalConfig}
				onOk={() => {
					if (resultModalConfig.title == '提示') {
						consultForm.current?.setValueByPath('applicationModel', '')
						setResultModalConfig({ open: false })
						return
					}
					showWarnList = false
					setResultModalConfig({ open: false })
					onSubmit()
				}}
				onCancel={() => {
					if (resultModalConfig.title == '提示') {
						consultForm.current?.setValueByPath('productType', lastProductTypeVal)
						setResultModalConfig({ open: false })
						return
					}
					showWarnList = true
					setResultModalConfig({ open: false })
				}}
			></ResultModal>
			<Detail
				drawerConfig={drawerConfig}
				setDrawerConfig={setHistoryDrawerConfig}
				state={{ ...drawerConfig?.state }}
			></Detail>
		</Spin>
	)
}
