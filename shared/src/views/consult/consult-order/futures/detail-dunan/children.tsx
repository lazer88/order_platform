import React, {
	useCallback,
	useContext,
	useEffect,
	useImperativeHandle,
	useMemo,
	useRef,
	useState
} from '@shared/deps/react'
import type { FCP as AFCP } from '@/components/approval'
import { SetState } from '@shared/deps/ahooks'
import { MyDrawerProps, TShowType } from '../interface'
import { Button, Form, Spin, Table, Space, message } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import { useBoolean } from '@/hooks'
import modules from './index.module.scss'
import { ConsultData, IOpptyPermissionKeyRes, THistoryColumns, TProductColumns } from './interface'
import { FormDetail } from '../../../components/form-detail'
import ResultModal, { ModalState } from '../../../components/result-modal'
import dayjs from '@shared/deps/dayjs'
import Approval from '@shared/src/views/consult/consult-order/futures/approval'
import { getProjectColumns, goodsColumns } from '../detail/config'
import {
	getConsultColumns,
	machineColumns,
	machineFormConfig,
	productColumns,
	productFormConfig,
	scoreColumns,
	scoreFormConfig,
	ortherFormColumns
} from './config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { AContext } from '../../../components/approval'
import {
	consultApprove,
	getConsultDetailById,
	getAdjustDetailById,
	getProjectDetailById,
	secondOrderConsultImportSure,
	secondOrderConsultAdjustPriceImportSure,
	viewConsultDetail,
	exportQuoteDetailApi
} from '@/api/consult/order'
import { queryTaskFormFieldPermission } from '@/api/finance/price-apply'
import FormRender, { FormInstance } from '@/components/form-render'
import UploadModal from '../../../components/device-import'
import { STRUCTURE, getDictInfo } from '@/utils/dict.handler'
import { deepCopy, downloadFileFromStream } from '@/utils/common'
import { TaskInfo } from '../../../components/approval/interface'
import DetailDunAn from './'
import TransferModal, {
	ModuleProps
} from '@shared/src/views/consult-technology/other-technology/detail/components/transfer-modal'
import AsyncButton from '@shared/src/components/async-button'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
	setDrawerConfig: SetState<MyDrawerProps>
	state: TShowType
	getPageList: () => void
	formRef?: any
	showTablePrice?: boolean
}

export enum REPLY_TYPE {
	/**机组和选型评分信息vo，*/
	DELIVERYREPLY = 'deliveryReply',
	/**产品列表vo*/
	REPLYDEVICEDETAILSVO = 'replyDeviceDetailsVO'
}
const dict = await getDictInfo(
	'consult_reply_device_details_product_type,consult_order_delivery_urgent_level,consult_order_delivery_type,consult_order_delivery_deduction_points,consult_second_class_reply_option',
	false,
	STRUCTURE.OBJECT_MAP
)
const additionalNotesDefaut =
	'1、设备使用地西藏、新疆在本报价基础上涨15%，青海、海南在本报价基础上涨10%；\u000A2、机组报价含运费（运输车辆由发运方选定，若由于现场条件限制或其他原因导致指定车辆类型，由此产生的差价需购买方承担）；\u000A3、本次初步报价单货期信息有误差，货期受多方因素制约，为避免误导，本次报价货期不可用，我司一旦收到正式询价订单确认数量、项目地址、偏远地区等信息，我们将立即启动货期核算流程，以最快速度为您反馈准确时间。'
const defaultProductFormVal = {
	requestValidityPeriod: 3,
	quoteIncludesTax: 13,
	additionalNotes: additionalNotesDefaut
}
export default function children(props: Partial<PContextProps>) {
	const { onUpdateConfig, setDrawerConfig, state, getPageList, formRef, showTablePrice } = props
	console.log(state)

	const { showType, apiFn } = state ?? {}
	const [transferModal, setTransferModal] = useSetState<ModuleProps>({
		open: false
	})
	const [loading, setLoading] = useBoolean(false)
	const [form] = Form.useForm()
	const machineForm = useRef<FormInstance>(null) // 机组表单
	const scoreForm = useRef<FormInstance>(null) // 评分表单
	const ortherForm = useRef<FormInstance>(null) // 产品其他信息表单
	const [spinning, setSpinning] = useBoolean(false) // 导入
	const [showUpload, setShowUpload] = useBoolean(false)
	const {
		toggle,
		onAsyncInit,
		onParamsHandler,
		onCancel,
		onSetApprovalState,
		taskKey,
		options,
		allowTransfer,
		taskId
	} = useContext(AContext)
	const [secondClassReplyOption, setSecondClassReplyOption] = useState<string>()
	const [consultDetail, setConsultDetail] = useSetState<ConsultData>({}) // 咨询信息详细
	const [projectDetail, setProjectDetail] = useState({}) //项目信息
	const [permissionKey, setPermissionKey] = useState<IOpptyPermissionKeyRes>({
		visibleFieldTags: [],
		editableFieldTags: []
	}) //列表字段不可查看和不可编辑权限
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '导入确认',
		open: false,
		loading: false,
		contTxt: undefined
	})
	const [hisDrawerConfig, setHisDrawerConfig] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批 34是盾安的查看和审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1400
	})
	let pageData = Form.useWatch([], form)

	useEffect(() => {
		setSpinning.on()
		if (state?.id && state?.processInstanceId && toggle) {
			setSpinning.off()
			toggle?.()
			onAsyncInit?.()
				.then(res => {
					getConsultDetail(res)
					if (state?.showType != 'see') {
						queryTaskFormFieldPermission({
							processInstanceId: state?.processInstanceId,
							taskKey: res?.taskKey
						}).then(({ data }) => {
							setPermissionKey(data)
						})
					}
				})
				.catch(err => {
					console.log('err', err)
				})
				.finally(toggle)
		} else if (state?.id) {
			getConsultDetail()
		}
	}, [state?.id])
	useEffect(() => {
		// onUpdateConfig存在就是审批
		if (onUpdateConfig && setDrawerConfig) {
			if (showType == 'see' || !options?.length) {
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
					footer:
						state?.status === 124 ? (
							void 0
						) : (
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
	}, [onUpdateConfig, setDrawerConfig, consultDetail, loading])
	// 检测是否有权限查看
	const checkEditPermission = useMemo(() => {
		const data: Record<any, Record<any, { check: boolean; edit?: boolean; name?: string }>> = {
			deliveryReply: {
				//机组信息评分信息 答复vo，
				projectUnitQty: { check: false, edit: false }, //项目机组数量
				unitSpecificationQuantity: { check: false, edit: false }, //机组规格数量
				selectionRating: { check: false, edit: false }, //选型评分
				deductionPoints: { check: false, edit: false }, //扣分点
				otherDescription: { check: false, edit: false }, //扣分点说明
				secondClassReplyOption: { check: false, edit: false }
			},
			replyDeviceDetailsVO: {
				importDeviceDetailButton: { check: false, edit: false }, // 导入按钮权限
				exportQuoteDetailButton: { check: false, edit: false }, // 导出报价清单按钮权限
				unitPriceInclTax: { check: false, edit: false }, //机组价格
				unitElectricalPriceInclTax: { check: false, edit: false }, //电气价格
				unitSparePartsPriceInclTax: { check: false, edit: false }, //散件拼装费
				totalUnitPriceInclTax: { check: false, edit: false }, //机组汇总价格
				subtotalInclTax: { check: false, edit: false }, //小计价格
				assemblyFeeTotalInclTax: { check: false, edit: false }, //拼装费总价格
				factoryPrice: { check: false, edit: false }, //出厂价
				requestValidityPeriod: { check: false, edit: false }, // 询价单的有效期（月）
				quoteIncludesTax: { check: false, edit: false }, //本报价单含税
				additionalNotes: { check: false, edit: false } //补充说明
			}
		}
		if (!consultDetail?.id) return data
		permissionKey?.visibleFieldTags?.forEach((i: string) => {
			Object.values(data).map(v => {
				if (v[i]) {
					v[i].check = true
				}
			})
		})
		permissionKey?.editableFieldTags?.forEach((i: string) => {
			Object.values(data).map(v => {
				if (v[i]) {
					v[i].edit = true
				}
			})
		})
		// data.replyDeviceDetailsVO.replyDeviceDetailsVO = {  check: false, edit: false }
		if (showType == 'see' || showType == 'receive' || showType == 'adjust' || !state?.processInstanceId) {
			Object.values(data).map(v => {
				Object.values(v)?.map(val => {
					val.check = true
				})
			})
			Object.values(data).map(v => {
				Object.keys(v)?.map(item => {
					if (consultDetail?.invisibleFieldTags?.includes(item)) {
						v[item].check = false
					}
				})
			})
		}

		return data
	}, [permissionKey, taskKey, consultDetail])

	/* 获取咨询单详情 */
	const getConsultDetail = useMemoizedFn(async (processParams?: Partial<TaskInfo> | undefined) => {
		try {
			setSpinning.on()
			let res: any
			if (showType == 'adjust' && state?.id) {
				res = await getAdjustDetailById(state?.id)

				res.data.invisibleFieldTags = []
			} else {
				if (showType == 'see') {
					res = await viewConsultDetail({ consultId: state?.id })
				} else {
					let fn = apiFn ? apiFn : getConsultDetailById
					res = await fn({
						consultId: state?.id,
						processInstanceId: processParams?.processInstanceId,
						taskKey: processParams?.taskKey
					})
					res.data.invisibleFieldTags = res.data.invisibleFieldTags ?? []
				}
			}
			let { deliveryReply, replyDeviceDetailsVO } = res.data
			if (deliveryReply) {
				deliveryReply.secondClassReplyOption = deliveryReply?.secondClassReplyOption?.toString()
				deliveryReply.deductionPoints = deliveryReply?.deductionPoints?.split(',')
			}
			setConsultDetail({
				...res.data
			})

			//根据项目id查询项目详情信息
			let res2: any = await getProjectDetailById({
				id: res?.data?.opptyProjectId
			})
			setProjectDetail({
				...res2.data,
				engineeringDescription: res.data.engineeringDescription
			})
			setSpinning.off()
			if (deliveryReply?.secondClassReplyOption) {
				setSecondClassReplyOption(deliveryReply?.secondClassReplyOption)
			}
			// 如果是审批或者调整价格，需要把字段回填
			if (showType == 'adjust' || showType == 'approval') {
				let formData: Record<string, TProductColumns> = {}
				replyDeviceDetailsVO?.deviceDetailVOList?.map((v: any, index: number) => {
					formData[index] = v
				})

				form?.setFieldsValue(formData)
				machineForm?.current?.setValues({ ...deliveryReply })
				scoreForm?.current?.setValues({ ...deliveryReply })
				ortherForm?.current?.setValues({
					...replyDeviceDetailsVO,
					additionalNotes: replyDeviceDetailsVO?.additionalNotes ?? additionalNotesDefaut,
					quoteIncludesTax: replyDeviceDetailsVO?.quoteIncludesTax ?? defaultProductFormVal?.quoteIncludesTax,
					requestValidityPeriod: replyDeviceDetailsVO?.requestValidityPeriod
						? replyDeviceDetailsVO?.requestValidityPeriod
						: defaultProductFormVal?.requestValidityPeriod
				})
			}
		} catch (error) {
			console.log(error)

			setSpinning.off()
		}
	})

	const onSubmit = useMemoizedFn(async () => {
		onParamsHandler?.().then(async params => {
			let obj: any = {
				...params,
				id: state?.id,
				actTaskHandleDTO: {
					...params
				},
				deliveryReply: {
					id: consultDetail?.deliveryReply?.id
				}
			}
			if (params.actionType == 1) {
				let machineData = await machineForm?.current?.validateFields() //机组信息
				let scoreData = await scoreForm?.current?.validateFields() // 评分内容
				let otherData = await ortherForm?.current?.validateFields() // 其他信息
				let productData = await form?.validateFields() // 设备信息
				if (
					checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO]?.importDeviceDetailButton.edit &&
					showType == 'approval' &&
					JSON.stringify(productData) === '{}'
				) {
					message.error('设备明细不能为空')
					return
				}
				if (machineData) {
					obj.deliveryReply = {
						...obj.deliveryReply,
						projectUnitQty: machineData?.projectUnitQty,
						unitSpecificationQuantity: machineData?.unitSpecificationQuantity
					}
				}
				if (scoreData) {
					obj.deliveryReply = {
						...obj.deliveryReply,
						secondClassReplyOption: scoreData?.secondClassReplyOption,
						selectionRating: scoreData?.selectionRating,
						deductionPoints: scoreData?.deductionPoints?.join(','),
						otherDescription: scoreData?.otherDescription
					}
					obj.actTaskHandleDTO = {
						...obj.actTaskHandleDTO,
						variablesMap: {
							secondClassReplyOption: scoreData?.secondClassReplyOption
						}
					}
				}
				if (otherData?.requestValidityPeriod || otherData?.quoteIncludesTax) {
					obj.deliveryReply = {
						...obj.deliveryReply,
						requestValidityPeriod: otherData?.requestValidityPeriod,
						quoteIncludesTax: otherData?.quoteIncludesTax,
						additionalNotes: otherData?.additionalNotes
					}
				}
				if (
					Object.values(productData)?.length &&
					checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO]?.importDeviceDetailButton.edit
				) {
					console.log('productData', productData)
					obj.replyDeviceDetailList = Object.values(productData)?.map((v: any) => ({
						...v,
						id: v?.id || v?.deviceDetailId,
						productType: v.productType == '非标' ? 2 : 1,
						unitPriceInclTax: checkHasEditPermission('unitPriceInclTax', v.unitPriceInclTax),
						unitElectricalPriceInclTax: checkHasEditPermission(
							'unitElectricalPriceInclTax',
							v.unitElectricalPriceInclTax
						),
						unitSparePartsPriceInclTax: checkHasEditPermission(
							'unitSparePartsPriceInclTax',
							v.unitSparePartsPriceInclTax
						),
						totalUnitPriceInclTax: checkHasEditPermission('totalUnitPriceInclTax', v.totalUnitPriceInclTax),
						subtotalInclTax: checkHasEditPermission('subtotalInclTax', v.subtotalInclTax),
						assemblyFeeTotalInclTax: checkHasEditPermission(
							'assemblyFeeTotalInclTax',
							v.assemblyFeeTotalInclTax
						),
						factoryPrice: checkHasEditPermission('factoryPrice', v.factoryPrice)
					}))
				}
			} else if (params.actionType == 2) {
				obj.deliveryReply = null
			}
			onSetApprovalState?.({ submit: true })
			if (JSON.stringify(obj.deliveryReply) == '{}') {
				obj.deliveryReply = null
			}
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
					// setDrawerConfig && setDrawerConfig({ open: false })
					// getPageList && getPageList()
				})
				.finally(() => {
					setLoading.off()
				})
		})
	})
	const checkHasEditPermission = (key: string | number, value?: any) => {
		if (checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO]?.[key]?.edit) {
			return value
		} else {
			return void 0
		}
	}
	//审批确认导入数据
	const enterImportData = useMemoizedFn(async (fileData: any) => {
		let res: any = await secondOrderConsultImportSure({
			consultId: state?.id,
			processInstanceId: state?.processInstanceId,
			successKey: fileData?.successDataKey,
			taskKey: taskKey
		})
		setConsultDetail({
			replyDeviceDetailsVO: {
				...consultDetail?.replyDeviceDetailsVO,
				deviceDetailVOList: res.data?.map((v: { productType: string }) => ({
					...v,
					productType: v.productType == '非标' ? 2 : 1
				}))
			}
		})
		let formData: Record<string, TProductColumns> = {}
		res?.data?.map((v: TProductColumns, index: number) => {
			formData[index] = v
		})
		form?.setFieldsValue(formData)
	})
	// 调整价格确认导入数据
	const adjustEnterImportData = useMemoizedFn(async (fileData: any) => {
		let { data }: any = await secondOrderConsultAdjustPriceImportSure({
			successKey: fileData.successDataKey
		})
		let list = consultDetail?.replyDeviceDetailsVO?.deviceDetailVOList
		let formData: Record<string, TProductColumns> = {}
		data = data?.map((v: { productType: string }) => ({
			...v,
			productType: v.productType == '非标' ? 2 : 1
		}))

		list?.map((v: any, index: number) => {
			let key = data?.findIndex((val: any) => val.deviceDetailId == v.deviceDetailId)
			if (key > -1) {
				v = data[key]
			}
			formData[index] = v
			return v
		})

		setConsultDetail({
			replyDeviceDetailsVO: {
				...consultDetail?.replyDeviceDetailsVO,
				deviceDetailVOList: list
			}
		})
		form?.setFieldsValue(formData)
	})
	// 把产品列表表单和答复表id传给父组件
	useImperativeHandle(formRef, () => ({
		getProductFormData: form?.validateFields,
		replyId: consultDetail?.deliveryReply?.id,
		requestValidityPeriod: consultDetail?.replyDeviceDetailsVO?.requestValidityPeriod
	}))
	const scoreFormWatch = {
		selectionRating: (value: number) => {
			if (value == 100) {
				scoreForm?.current?.setSchemaByPath('otherDescription', {
					hidden: true
				})
			} else {
				let value2 = scoreForm?.current?.getValueByPath('deductionPoints')
				deductionPointsChange(value2)
			}
		},
		deductionPoints: (value: any) => {
			deductionPointsChange(value)
		},
		secondClassReplyOption: (value: string) => {
			console.log(value)

			setSecondClassReplyOption(value)
		}
	}
	// 扣分变化后要修改扣分点和说明的展示
	const deductionPointsChange = useMemoizedFn((value: any) => {
		scoreForm?.current?.setSchemaByPath('otherDescription', {
			hidden: !value?.includes('6') || !checkEditPermission[REPLY_TYPE.DELIVERYREPLY]?.otherDescription?.check
		})
	})
	// 查看历史咨询单
	const checkHistory = useMemoizedFn((record: THistoryColumns) => {
		setHisDrawerConfig({
			open: true,
			type: 2,
			state: {
				id: record.consultOrderDeliveryId,
				processInstanceId: record?.processInstanceId,
				showType: 'see',
				consultType: record?.consultType
			},
			statusActionList: void 0,
			footer: void 0
		})
	})
	// 删除设备
	const delItem = useMemoizedFn(async (index: number) => {
		let list = deepCopy(consultDetail?.replyDeviceDetailsVO?.deviceDetailVOList)
		list = list.filter((v: TProductColumns, key: number) => index !== key)
		let formData: Record<string, TProductColumns> = {}
		list?.map((v: TProductColumns, index: number) => {
			formData[index] = v
		})
		setConsultDetail({
			replyDeviceDetailsVO: {
				...consultDetail?.replyDeviceDetailsVO,
				deviceDetailVOList: list
			}
		})
		form?.setFieldsValue(formData)
	})
	// const [machineFormData, setMachineFormData] = useState<{
	// 	projectUnitQty?: number,
	// 	unitSpecificationQuantity?: number,
	// } | undefined>({
	// 	projectUnitQty: 0,
	// 	unitSpecificationQuantity: 0
	// })
	// let machineFormData = { projectUnitQty: 0, unitSpecificationQuantity: 0 }
	const machineChange = {
		'#': (e: any) => {
			if (e?.projectUnitQty >= e?.unitSpecificationQuantity) {
				machineForm?.current?.validateFields()
			}
		}
	}
	// 导出报价清单
	const exportQuoteDetail = useMemoizedFn(async () => {
		return new Promise<void>(resolve => {
			if (!state?.processInstanceId) {
				message.warning('暂无权限')
				return resolve()
			}
			if (
				(!consultDetail?.replyDeviceDetailsVO?.deviceDetailVOList?.[0]?.deviceDetailId &&
					Number(consultDetail?.deliveryReply?.secondClassReplyOption) === 1) ||
				(Number(consultDetail?.deliveryReply?.secondClassReplyOption) === 2 &&
					!consultDetail?.replyDeviceDetailsVO?.deviceDetailVOList?.[0]?.deviceDetailId)
			) {
				//答复选项：有非标，价格表是有id的；无非标，价格表没有id
				message.warning('暂无价格数据')
				return resolve()
			}
			exportQuoteDetailApi({ consultId: state?.id, processInstanceId: state?.processInstanceId })
				.then(res => {
					console.log(res)
					downloadFileFromStream(
						res.data,
						`二类订单咨询单报价明细-${consultDetail.itemCode}-导出-${dayjs().format(
							'YYYY-MM-DD-HHmm'
						)}.xlsx`
					)
				})
				.finally(() => {
					resolve()
				})
		})
	})
	const columns = useMemo(() => {
		return productColumns(
			checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO],
			delItem,
			showType,
			showTablePrice,
			consultDetail
		)
	}, [consultDetail, showTablePrice, showType, checkEditPermission])
	const summary = useCallback(() => {
		if (!pageData || JSON.stringify(pageData) == '{}') return <></>
		let data: any = Object.values(pageData)
		const { replyDeviceDetailsVO } = checkEditPermission
		let quantityKey = 0
		let totalSubtotalInclTaxKey = 0
		let assemblyFeeTotalInclTaxKey = 0
		console.log(columns)

		columns?.map((v, index) => {
			if (v?.key === 'quantity') {
				quantityKey = index
			}
			if (v.key === 'subtotalInclTax') {
				totalSubtotalInclTaxKey = index
			}
			if (v.key === 'assemblyFeeTotalInclTax') {
				assemblyFeeTotalInclTaxKey = index
			}
		})
		let totalQuantity = 0
		let totalSubtotalInclTax = 0
		let totalAssemblyFeeTotalInclTax = 0
		data?.map((val: any) => {
			totalQuantity += Number(val.quantity)
			totalSubtotalInclTax += Number(val.subtotalInclTax)
			totalAssemblyFeeTotalInclTax += Number(val.assemblyFeeTotalInclTax)
		})
		return (
			<Table.Summary.Row>
				<Table.Summary.Cell index={0} colSpan={quantityKey}>
					总计
				</Table.Summary.Cell>
				<Table.Summary.Cell
					index={1}
					colSpan={
						totalSubtotalInclTaxKey
							? totalSubtotalInclTaxKey - quantityKey
							: assemblyFeeTotalInclTaxKey
							? assemblyFeeTotalInclTaxKey - (totalSubtotalInclTaxKey || quantityKey)
							: undefined
					}
				>
					{totalQuantity}
				</Table.Summary.Cell>
				{!consultDetail?.invisibleFieldTags?.includes('subtotalInclTax') &&
					replyDeviceDetailsVO?.subtotalInclTax?.check && (
						<Table.Summary.Cell
							index={1}
							colSpan={
								assemblyFeeTotalInclTaxKey
									? assemblyFeeTotalInclTaxKey - totalSubtotalInclTaxKey
									: undefined
							}
						>
							{Math.round(totalSubtotalInclTax * 100) / 100}
						</Table.Summary.Cell>
					)}
				{!consultDetail?.invisibleFieldTags?.includes('assemblyFeeTotalInclTax') &&
					replyDeviceDetailsVO?.assemblyFeeTotalInclTax?.check && (
						<Table.Summary.Cell index={1}>
							{Math.round(totalAssemblyFeeTotalInclTax * 100) / 100}
						</Table.Summary.Cell>
					)}
			</Table.Summary.Row>
		)
	}, [pageData])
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
						<i>{consultDetail.applicationPersonPhone}</i>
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
				labelStyle={{ width: '140px' }}
				datas={projectDetail}
			></FormDetail>
			<div style={{ marginBottom: '45px' }}></div>
			<div style={{ display: 'flex', gap: '20px' }}>
				<div style={{ flex: 1 }}>
					<TitleBar label="咨询信息"></TitleBar>
					<div className={modules.card} style={{ marginBottom: '64px' }}>
						<TitleBar label="产品信息"></TitleBar>
						<FormDetail
							columns={goodsColumns(consultDetail)}
							labelStyle={{ width: '140px' }}
							datas={consultDetail}
						></FormDetail>
						<div style={{ marginBottom: '45px' }}></div>
						<TitleBar label="咨询内容"></TitleBar>
						<FormDetail
							columns={getConsultColumns(dict, checkHistory, consultDetail)}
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
							<div style={{ lineHeight: '32px' }}>
								咨询单号：
								<span
									onClick={() => {
										setHisDrawerConfig({
											open: true,
											type: 3,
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
									style={{ color: '#503FA6', cursor: 'pointer' }}
								>
									{consultDetail?.historyDeliveryDetail?.code}
								</span>
							</div>
						</div>
						<div className={modules.card} style={{ marginBottom: '64px' }}>
							<TitleBar label="产品信息"></TitleBar>
							<FormDetail
								columns={goodsColumns(consultDetail)}
								labelStyle={{ width: '140px' }}
								datas={consultDetail?.historyDeliveryDetail}
							></FormDetail>
							<div style={{ marginBottom: '45px' }}></div>
							<TitleBar label="咨询内容"></TitleBar>
							<FormDetail
								columns={getConsultColumns(dict, checkHistory, consultDetail)}
								labelStyle={{ width: '140px' }}
								datas={consultDetail?.historyDeliveryDetail}
							></FormDetail>
						</div>
					</div>
				) : (
					<></>
				)}
			</div>
			{showType != 'receive' && (
				<>
					<TitleBar label="答复信息"></TitleBar>
					<div className={modules.card}>
						<div>
							<TitleBar label="答复内容"></TitleBar>
							{/* 机组信息 */}
							<div>
								{state?.showType == 'approval' &&
								(checkEditPermission[REPLY_TYPE.DELIVERYREPLY].projectUnitQty.edit ||
									checkEditPermission[REPLY_TYPE.DELIVERYREPLY].unitSpecificationQuantity.edit) ? (
									<>
										<FormRender
											ref={machineForm}
											watch={machineChange}
											schema={machineFormConfig(
												checkEditPermission[REPLY_TYPE.DELIVERYREPLY],
												machineForm
											)}
										></FormRender>
									</>
								) : (
									// 查看时候，详情接口有对应数据才显示模块，且如果有审批id，要根据权限显示对应字段
									<>
										{consultDetail?.[REPLY_TYPE.DELIVERYREPLY] && (
											<>
												<FormDetail
													columns={machineColumns(
														checkEditPermission[REPLY_TYPE.DELIVERYREPLY],
														consultDetail
													)}
													labelStyle={{ width: '140px' }}
													datas={consultDetail?.[REPLY_TYPE.DELIVERYREPLY]}
												></FormDetail>
											</>
										)}
									</>
								)}
							</div>
							{/* 评分信息 */}
							<div>
								{state?.showType == 'approval' &&
								(checkEditPermission[REPLY_TYPE.DELIVERYREPLY].selectionRating.edit ||
									checkEditPermission[REPLY_TYPE.DELIVERYREPLY].deductionPoints.edit ||
									checkEditPermission[REPLY_TYPE.DELIVERYREPLY].secondClassReplyOption.edit) ? (
									<>
										<FormRender
											ref={scoreForm}
											schema={scoreFormConfig(
												checkEditPermission[REPLY_TYPE.DELIVERYREPLY],
												dict,
												consultDetail
											)}
											watch={scoreFormWatch}
										></FormRender>
									</>
								) : (
									// 查看时候，详情接口有对应数据才显示模块，且如果有审批id，要根据权限显示对应字段
									<>
										{consultDetail?.[REPLY_TYPE.DELIVERYREPLY] && (
											<>
												<FormDetail
													columns={scoreColumns(
														checkEditPermission[REPLY_TYPE.DELIVERYREPLY],
														dict
													)}
													labelStyle={{ width: '140px' }}
													datas={consultDetail?.[REPLY_TYPE.DELIVERYREPLY]}
												></FormDetail>
											</>
										)}
									</>
								)}
							</div>
							{/* 产品列表信息 */}
							<div>
								<div style={{ display: 'flex', alignItems: 'baseline' }}>
									<div
										style={{
											width: '140px',
											marginRight: '7px',
											fontWeight: 'bold',
											color: '#999',
											textAlign: 'right'
										}}
									>
										二类产品列表:
									</div>
									<div style={{ flex: 1, width: 0 }}>
										<Space>
											{((checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO]
												?.importDeviceDetailButton.edit &&
												secondClassReplyOption === '1' &&
												showType == 'approval') ||
												showType == 'adjust') && (
												<Button
													type="primary"
													style={{ marginBottom: '20px' }}
													onClick={() => setShowUpload.on()}
												>
													导入设备明细
												</Button>
											)}
											{((checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO]
												?.exportQuoteDetailButton.check &&
												showType == 'approval') ||
												(showType == 'see' &&
													!consultDetail?.invisibleFieldTags?.includes(
														'exportQuoteDetailButton'
													))) && (
												<AsyncButton
													type="primary"
													style={{ marginBottom: '20px' }}
													onClick={async () => await exportQuoteDetail()}
												>
													导出报价清单
												</AsyncButton>
											)}
										</Space>
										<Form form={form} component={false}>
											<Table
												style={{ marginBottom: '20px' }}
												columns={columns}
												rowKey={(record, index) => record?.deviceDetailId ?? index!}
												// secondClassReplyOption === '1' => secondClassReplyOption === '1' || secondClassReplyOption === '2' 兼容客户端导入价格，在2的情况下也能查看数据
												dataSource={
													(secondClassReplyOption === '1' ||
														secondClassReplyOption === '2') &&
													consultDetail?.replyDeviceDetailsVO?.deviceDetailVOList
														? consultDetail?.replyDeviceDetailsVO?.deviceDetailVOList
														: []
												}
												summary={summary}
												pagination={false}
												scroll={{ x: 1500 }}
											></Table>
										</Form>
									</div>
								</div>

								{state?.showType == 'approval' &&
								(checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO].requestValidityPeriod.edit ||
									checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO].quoteIncludesTax.edit) ? (
									<>
										<FormRender
											ref={ortherForm}
											initialValues={defaultProductFormVal}
											schema={productFormConfig(
												checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO]
											)}
										></FormRender>
									</>
								) : (
									// 查看时候，详情接口有对应数据才显示模块，且如果有审批id，要根据权限显示对应字段
									<>
										{consultDetail?.[REPLY_TYPE.REPLYDEVICEDETAILSVO] && (
											<>
												<FormDetail
													columns={ortherFormColumns(
														checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO]
													)}
													labelStyle={{ width: '150px' }}
													datas={consultDetail?.[REPLY_TYPE.REPLYDEVICEDETAILSVO]}
												></FormDetail>
											</>
										)}
									</>
								)}
								{/* <FormRender
								ref={ortherForm}
								schema={productFormConfig(checkEditPermission[REPLY_TYPE.REPLYDEVICEDETAILSVO])}
							></FormRender> */}
							</div>
						</div>
					</div>
				</>
			)}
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
			<UploadModal
				visible={showUpload}
				hasTip={true}
				onClose={() => setShowUpload.off()}
				stepsTitle={['上传文件', '确认导入']}
				title={'导入设备明细'}
				uploadConfig={{
					accept: '.xlsx', // 文件类型
					max: 1,
					maxFileSize: 1024 * 1024,
					showType,
					consultId: state?.id,
					replyId: consultDetail?.deliveryReply?.id
				}}
				onSuccess={async (res: any) => {
					setShowUpload.off()
					let formData = await form?.getFieldsValue()
					if (res.isAdjust) {
						adjustEnterImportData(res)
						setShowUpload.off()
						return
					}
					if (formData?.[0]) {
						setModal_obj({
							open: true,
							contTxt: {
								title: '导入设备明细',
								txt: '表格已有数据，再次导入将覆盖原数据',
								warn: '导入后将清空原有表格数据，你还要继续吗？'
							},
							onOk: () => {
								setModal_obj({ open: false })
								enterImportData(res)
								setShowUpload.off()
							}
						})
						return
					}
					enterImportData(res)
					setShowUpload.off()
				}} // 成功
			/>
			<ResultModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={400}
				footer={modal_obj.footer}
				{...modal_obj}
			></ResultModal>
			{/* 历史咨询单弹窗 */}
			{hisDrawerConfig.type === 2 && (
				<Approval
					drawerConfig={hisDrawerConfig}
					setDrawerConfig={setHisDrawerConfig}
					state={{ ...hisDrawerConfig?.state }}
					showTablePrice={true}
				></Approval>
			)}
			{hisDrawerConfig.type === 3 && (
				<DetailDunAn
					drawerConfig={hisDrawerConfig}
					setDrawerConfig={setHisDrawerConfig}
					state={{ ...hisDrawerConfig?.state }}
					showTablePrice={false}
				></DetailDunAn>
			)}
		</Spin>
	)
}
