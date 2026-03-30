import { useEffect, useContext, useState, useRef, useMemo } from '@shared/deps/react'
// import { AContext } from '@/components/approval'
// import { AContext } from '@/views/consult/components/approval'
import TitleBar from '@/components/title-bar'
import modules from './index.module.scss'
import useCategoryOptions, {
	answerColumns,
	consultColumns,
	findLastLevel,
	opptyColumns,
	productColumns,
	replySchema
} from './config'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
// import { FormDetail } from "@/views/order-management/order/approve/const"
import { useSetState, SetState, useMemoizedFn } from '@shared/deps/ahooks'
import dayjs from '@shared/deps/dayjs'
import { useBoolean } from '@/hooks'
import type { FCP as AFCP } from '@/components/approval'
import { Button, Space, message } from '@shared/deps/antd'
import {
	viewTechnologicalConsult,
	checkTechnologicalConsult,
	getOpptyInfoById,
	getProjectInfoByParam,
	consultApprove
} from '@/api/consult/technical'
import FormRender, { FormInstance } from '@/components/form-render'
// import { MyDrawerProps } from '../..'
import { queryTaskFormFieldPermission } from '@/api/finance/price-apply'
// import { TShowType } from '@/views/consult/consult-order/futures'
// import { FormDetail } from '@/views/approval/order-info/view/approve/const'
// import { FormDetail } from "@/views/auth-management/common-components/form-detail"
import ApplyDom from './components/apply-dom'
import { ACP } from '../../product-selection/components/approval/interface'
import { DrawerProps } from '@/components/drawer'
import { changeFileValue, checkTechReply, IOpptyPermissionKeyRes } from '../../product-selection/config'
import { FormDetail } from '../../product-selection/components/form-detail'
import ApplyDomV2 from './components/apply-dom-v2'
import { applyDomV2Submit } from '../detail/submit-config-v2'
import { oldSubmit } from '../detail/submit-config'
import { binaryValueToArray } from '../../product-selection/submit-config-v2'
import TransferModal, { ModuleProps } from './components/transfer-modal'
import { rateReadOnly, rateSchema, rateText, textAreaOnly } from '@shared/src/views/consult-technology/product-selection/components/rate-config/config'
import { showEvaluationDom } from '../../config'
const dict = await DictHandler('oppty_project_type,oppty_project_status,oppty_participation_mode', {
	structure: STRUCTURE.OBJECT_MAP
})

export type TShowType = {
	id: number
	processInstanceId?: string
	showType: string
	consultType?: number
	status?: number
	showApproveRecord?: boolean
}

export interface MyDrawerProps extends DrawerProps {
	type: number
	state: TShowType //see 是查看，receive 是接单， approve 是审批
	loading?: boolean
	statusActionList?: string[]
}

interface PContextProps extends AFCP {
	onUpdateConfig?: SetState<Partial<PContextProps>>
	otherDrawer: MyDrawerProps
	setOtherDrawer: SetState<MyDrawerProps>
	state: TShowType
	getPageList: Function
}

type IProps = {
	AContext: React.Context<Partial<ACP>>
}

export default function index(props: Partial<PContextProps> & IProps) {
	console.log(props)

	const { onUpdateConfig, state, setOtherDrawer, getPageList, AContext } = props
	// 商经部
	const commerceEconomics = {
		isReplyForm: useRef<FormInstance>(null),
		replyForm: useRef<FormInstance>(null),
		techReplyForm: useRef<FormInstance>(null),

		handleReply: useRef<FormInstance>(null), // 直代签商经部处理 商经部答复内容
		otherHandleReply: useRef<FormInstance>(null) // 直代签商经部处理 商经部其他科室答复内容
	}
	const { isReplyForm, replyForm, techReplyForm, handleReply, otherHandleReply } = commerceEconomics
	// 商技部
	const commerceTechnical = {
		commerceIsReplyForm: useRef<FormInstance>(null),
		commerceReplyForm: useRef<FormInstance>(null),
		commerceTechReplyForm: useRef<FormInstance>(null)
	}
	const { commerceIsReplyForm, commerceReplyForm, commerceTechReplyForm } = commerceTechnical
	const { showType } = state ?? {}
	const {
		toggle,
		onAsyncInit,
		onParamsHandler,
		onCancel,
		onSetApprovalState,
		onVariablesMapChange,
		allowTransfer,
		taskId
	} = useContext(AContext)
	console.log(useContext(AContext))

	const [isOpp, setIsOpp] = useBoolean(true)
	const [baseData, setBaseData] = useState<any>({})
	const [opptyData, setOpptyData] = useState<any>({})
	const [cateOptions] = useCategoryOptions()
	const [submitLoading, setSubmitLoading] = useBoolean(false)
	const [permissionKey, setPermissionKey] = useState<IOpptyPermissionKeyRes>({
		invisibleFieldTags: [],
		uneditableFieldTags: []
	}) //列表字段不可查看和不可编辑权限
	const [transferModal, setTransferModal] = useSetState<ModuleProps>({
		open: false
	})
	// 商经部其他科室答复
	const [otherSJBOpen, setOtherSJBOpen] = useState(false)

	// 直代签标志
	const [isShowApplyDomV2, setIsShowApplyV2] = useState(false)

	useEffect(() => {
		if (!cateOptions) return
		state?.id && onGetDetail(state?.id)
	}, [state?.id, cateOptions])
	useEffect(() => {
		if (state?.processInstanceId) {
			toggle?.()
			onAsyncInit?.()
				.then(res => {
					if (showType === 'approve') {
						queryTaskFormFieldPermission({
							processInstanceId: state?.processInstanceId,
							taskKey: res?.taskKey
						}).then(({ data }) => {
							// 新加字段
							const newWord = [
								'businessInstruction',
								'needTechReply',
								'businessFile',
								'technologyReplySjbVO',
								'technologyConsultReplyType',
								'businessInternalInstruction',
								'businessInternalFile',
								'internalReplyContent',
								'internalFile'
							]
							let endData = data
							for (let i of newWord) {
								// 可视里面没有，则塞进不可编辑和不可视里
								if (!endData?.visibleFieldTags?.includes(i)) {
									endData?.uneditableFieldTags?.push(i)
									endData?.invisibleFieldTags?.push(i)
								}
							}
							setPermissionKey(endData)
						})
					}
				})
				.finally(toggle)
		}
	}, [state?.processInstanceId])

	const applyV2SetState = (technologyReply: any, technologyReplySjbVO: { replyContent?: string; file?: string }) => {
		const {
			needTechReply,
			businessInstruction,
			businessFile,
			businessInternalInstruction,
			businessInternalFile,
			internalReplyContent,
			internalFile
		} = technologyReply || {}
		const endNeedTechReply = binaryValueToArray(needTechReply)
		handleReply?.current?.setValues({
			// 有值情况下，3要赋值成[1, 2]，1 或者 2赋值成数组，没有直接用undefined，不然会默认赋值[]，导致跳过必填校验
			needTechReply: endNeedTechReply,
			businessInstruction: businessInstruction,
			businessFile: changeFileValue(businessFile),
			businessInternalInstruction: businessInternalInstruction,
			businessInternalFile: changeFileValue(businessInternalFile)
		})

		if (endNeedTechReply?.includes?.(2)) {
			setOtherSJBOpen && setOtherSJBOpen?.(true)
		} else {
			setOtherSJBOpen && setOtherSJBOpen?.(false)
		}
		if (endNeedTechReply?.includes?.(1)) {
			setSJBOpen && setSJBOpen?.(true)
		} else {
			setSJBOpen && setSJBOpen?.(false)
		}
		otherHandleReply?.current?.setValues({
			internalReplyContent: internalReplyContent,
			internalFile: changeFileValue(internalFile)
		})
		setSJBValue(technologyReplySjbVO)
	}

	const setSJBValue = (technologyReplySjbVO: { replyContent?: string; file?: string }) => {
		// 商技部答复信息
		commerceReplyForm?.current?.setValues({
			replyContent: technologyReplySjbVO?.replyContent,
			file:
				technologyReplySjbVO?.file &&
				JSON.parse(technologyReplySjbVO?.file).map((u: any) => ({
					name: u.fileName,
					src: u.fileUrl
				}))
		})
	}

	const onGetDetail = async (id: number) => {
		try {
			let res: any =
				showType === 'approve' ? await viewTechnologicalConsult(id) : await checkTechnologicalConsult(id)

			setBaseData({
				...res.data,
				...res.data.consultTechnology,
				...res?.data?.technologyItem,
				categoryName: res?.data?.technologyItem?.categoryName
					? res?.data?.technologyItem?.categoryName
					: findLastLevel(cateOptions as any, res?.data?.technologyItem?.categoryId)?.name,
				code: res.data.consultTechnology?.code
			})
			if (showType !== 'approve') {
				let checkPermissionKey: IOpptyPermissionKeyRes = {
					invisibleFieldTags: [],
					uneditableFieldTags: []
				}
				res?.data?.technologyReply &&
					Object.entries(res?.data?.technologyReply).forEach(item => {
						if (item[1] === void 0 || item[1] === null) {
							checkPermissionKey.invisibleFieldTags.push(item[0])
						}
					})
				setPermissionKey(checkPermissionKey)
			}
			isReplyForm?.current?.setValueByPath('needTechReply', 1)
			// 商经部答复信息
			replyForm?.current?.setValues({
				replyContent: res?.data?.technologyReply?.replyContent,
				file:
					res?.data?.technologyReply?.file &&
					JSON.parse(res?.data?.technologyReply?.file).map((u: any) => ({
						name: u.fileName,
						src: u.fileUrl
					}))
			})
			const endTechnologyReplySjbVO = res?.data?.technologyReplySjbVO
			// 商技部答复信息
			setSJBValue(endTechnologyReplySjbVO)

			// 商经部说明
			if (res?.data?.technologyReply?.needTechReply === 0 || res?.data?.technologyReply?.needTechReply === 1) {
				isReplyForm?.current?.setValueByPath('needTechReply', res?.data?.technologyReply?.needTechReply)
				// 设置商技部信息模块是否显示
				setSJBOpen(res?.data?.technologyReply?.needTechReply === 1 ? true : false)
			}
			if (res?.data?.technologyReply?.needTechReply === 1) {
				techReplyForm.current?.setValues({
					businessInstruction: res?.data?.technologyReply?.businessInstruction,
					businessFile:
						res?.data?.technologyReply?.businessFile &&
						JSON.parse(res?.data?.technologyReply?.businessFile).map((u: any) => ({
							name: u.fileName,
							src: u.fileUrl
						}))
				})
			}
			// 项目 商机数据
			if (res?.data?.consultTechnology.opptyProjectId) {
				let res2: any = await getProjectInfoByParam({ id: res?.data?.consultTechnology.opptyProjectId })
				{
					/* // 总部代签 总部参与方式 = 总部直签 | 总部代签 | 总部直签工程商; 总部参与方式 !== 销售公司直接操作 1130版本之前的用销售公司的逻辑，不为1130的才可用直代签*/
				}
				// const openV2 = (res2?.data?.participationMode && ![4]?.includes(res2?.data?.participationMode)) && !res?.data?.consultTechnology?.remark?.includes('20251130')
				const mode = res2?.data?.participationMode
				const isNotMode4 = mode != null && ![4].includes(mode)
				const hasNoMagicRemark = !res?.data?.consultTechnology?.remark?.includes('20251130')
				const openV2 = isNotMode4 && hasNoMagicRemark

				setIsShowApplyV2(openV2)
				if (openV2) {
					setSJBOpen(false)
					applyV2SetState(res?.data?.technologyReply, endTechnologyReplySjbVO)
				}
				setOpptyData(res2.data)
				setIsOpp.off()
				return
			}
			if (res?.data?.consultTechnology.opptyId) {
				let res3: any = await getOpptyInfoById(res?.data?.consultTechnology.opptyId)
				setOpptyData({ ...res3.data, oppCode: res3?.data?.code })
				setIsOpp.on()
			}
		} catch (error) {
			console.log(error)
		}
	}

	const [SJBOpen, setSJBOpen] = useState(true)

	// 检测是否有权限查看
	const checkEditPermission = useMemo(() => {
		const data: Record<string, Record<string, { check: boolean; edit?: boolean; name?: string }>> = {
			deliveryReply: {
				//咨询答复vo，包含产品选型、交货周期和待报价
				replyContent: { check: true, edit: true }, // 答复内容
				file: { check: true, edit: true }, // 文件
				// 商经部答复
				businessInstruction: { check: true, edit: true }, // 商经部说明
				needTechReply: { check: true, edit: true }, // 是否需要商技部说明
				businessFile: { check: true, edit: true }, // 商经部文件

				// 答复方式
				technologyConsultReplyType: { check: true, edit: true },

				// 商经部其他科室答复
				businessInternalInstruction: { check: true, edit: true }, // 转给商经部其他科室内容
				businessInternalFile: { check: true, edit: true }, // 转给商经部其他科室附件

				internalReplyContent: { check: true, edit: true }, // 商经部其他科室答复
				internalFile: { check: true, edit: true } // 商经部其他科室附件
			},
			technologyReplySjbVO: {
				technologyReplySjbVO: { check: true, edit: true } // 商技部答复
			}
		}
		// 如果是查看，答复内容值为空则不显示
		if (showType === 'see') {
			baseData?.technologyReply &&
				Object.entries(baseData?.technologyReply).forEach(item => {
					// item[0]为key，item[1]为值
					// console.log(item[0], item[1])
					Object.values(data).map(v => {
						// 值为空不显示
						if ((item[1] === void 0 || item[1] === null) && v[item[0]]) {
							v[item[0]].check = false
						}
					})
				})
		} else {
			// 审批走审批权限
			permissionKey?.invisibleFieldTags?.forEach((i: string) => {
				Object.values(data).map(v => {
					if (v[i]) {
						v[i].check = false
					}
				})
			})

			permissionKey?.uneditableFieldTags?.forEach((i: string) => {
				Object.values(data).map(v => {
					if (v[i]) {
						v[i].edit = false
					}
				})
			})

			// permissionKey?.invisibleFieldTags?.forEach((i: string) => {
			//     Object.values(data).map(v => {
			//         if (v[i]) {
			//             v[i].check = false
			//         }
			//     })
			// })
		}
		// 如果是查看，所有的可编辑变成不可编辑
		// if (openType == 'check') {
		// 	Object.values(data).map(v => {
		// 		Object.values(v)?.map(val => {
		// 			val.edit = false
		// 		})
		// 	})
		// }
		return data
	}, [permissionKey, baseData?.technologyReply, showType])

	const handleSubmit = useMemoizedFn(async () => {
		const params = {
			onParamsHandler,
			baseData,
			handleReply,
			checkEditPermission,
			state,
			replyForm,
			opptyData,
			commerceReplyForm,
			otherHandleReply,
			setSubmitLoading,
			consultApprove,
			setOtherDrawer,
			getPageList,
			onSetApprovalState,
			isReplyForm,
			techReplyForm
		}
		isShowApplyDomV2 ? applyDomV2Submit(params) : oldSubmit(params)
	})
	const onTransfer = () => {
		setTransferModal({
			open: true
		})
	}
	useEffect(() => {
		if (onUpdateConfig && setOtherDrawer) {
			if (showType == 'approve') {
				onUpdateConfig({
					footer: (
						<Space className={modules['flex-end']}>
							<Button type="primary" ghost onClick={() => setOtherDrawer({ open: false })}>
								取消
							</Button>
							{allowTransfer && (
								<Button type="primary" loading={submitLoading} onClick={onTransfer}>
									转审
								</Button>
							)}
							<Button type="primary" loading={submitLoading} onClick={handleSubmit}>
								提交
							</Button>
						</Space>
					),
					okButtonProps: void 0,
					cancelButtonProps: void 0
				})
			} else if (showType === 'check' || showType === 'see') {
				onUpdateConfig({
					footer: <></>,
					okButtonProps: void 0,
					cancelButtonProps: void 0
				})
			}
		}
	}, [onUpdateConfig, setOtherDrawer, submitLoading, allowTransfer])

	const form = useRef<FormInstance>(null)

	const evaluationDom = useMemo(() => {
		const technologyItem = baseData?.technologyItem
        // 有评价按钮，或者已评价
        const isShow = technologyItem?.evaluationStatus === 2
        if (isShow) {
            const value = technologyItem

            setTimeout(() => {
                form?.current?.setValues({
                    replyTimeliness: value?.replyTimeliness,
                    technicianAttitude: value?.technicianAttitude,
                    meetProjectRequirement: value?.meetProjectRequirement,
                    unsatisfiedReason: value?.unsatisfiedReason,
                })
            }, 500);
        }
        return <>
            {
                isShow && <div className="mt-64">
                    <TitleBar
                        label={'服务评价'}>
                    </TitleBar>
                    <FormRender
						colon
                        readOnly={true}
                        ref={form}
                        schema={rateSchema(true)}
                        widgets={{ rateReadOnly, rateText, textAreaOnly }}
                    ></FormRender>
                </div>
            }
        </>
    }, [baseData?.technologyItem])

	return (
		<>
			<div className={modules['other']}>
				<div className={modules['right']}>
					<div
						style={{
							marginLeft: '12px',
							borderBottom: '1px solid #ecebf0',
							marginBottom: '16px',
							paddingBottom: '16px'
						}}
					>
						<div style={{ display: 'flex' }}>
							<div
								style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px', marginRight: '30px' }}
							>
								咨询子单号：{baseData?.technologyItem?.code ?? '--'}
							</div>
							<div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px' }}>
								咨询单号：{baseData?.code ?? '--'}
							</div>
						</div>
						<div style={{ display: 'flex', alignItems: 'center' }}>
							<div style={{ color: '#666666' }}>
								<div style={{ marginBottom: '16px' }}>申请人</div>
								<div>{baseData?.applicant ?? '--'}</div>
							</div>
							<div
								style={{
									borderLeft: '1px solid #ecebf0',
									width: '1px',
									height: '40px',
									margin: '0 24px'
								}}
							></div>
							<div style={{ color: '#666666' }}>
								<div style={{ marginBottom: '16px' }}>申请人联系电话</div>
								<div>{baseData?.applicationPersonPhone ?? '--'}</div>
							</div>
							<div
								style={{
									borderLeft: '1px solid #ecebf0',
									width: '1px',
									height: '40px',
									margin: '0 24px'
								}}
							></div>
							<div style={{ color: '#666666' }}>
								<div style={{ marginBottom: '16px' }}>申请时间</div>
								<div>
									{baseData?.applicationTime
										? dayjs(baseData?.applicationTime).format('YYYY-MM-DD HH:mm:ss')
										: '--'}
								</div>
							</div>
						</div>
					</div>
					<TitleBar label={'商机/项目信息'}></TitleBar>
					<div style={{ padding: '0 24px' }}>
						<FormDetail
							labelStyle={{ fontWeight: '500', width: '160px' }}
							valueStyle={{ width: 'calc(100% - 160px)' }}
							columns={opptyColumns(dict, isOpp)}
							datas={{ ...opptyData, ...baseData }}
						/>
					</div>
					<div style={{ marginBottom: '45px' }}></div>
					<TitleBar label={'咨询信息'}></TitleBar>
					<div className={modules['card']}>
						<TitleBar label={'产品信息'}></TitleBar>
						<FormDetail
							labelStyle={{ fontWeight: '500', width: '160px' }}
							columns={productColumns()}
							datas={baseData}
						/>
						{baseData?.technologyItem && (
							<>
								{' '}
								<TitleBar label={'咨询内容'}></TitleBar>
								<FormDetail
									labelStyle={{ fontWeight: '500', width: '160px' }}
									columns={consultColumns()}
									datas={baseData?.technologyItem}
								/>
							</>
						)}
					</div>
					
					{/* 有答复信息的时候可以显示，审批的时候要显示 */}
					{(baseData?.technologyReply || showType === 'approve') && (
						<>
							<TitleBar label={'答复信息'}></TitleBar>
							<div className={modules['card']}>
								{/* 商经部答复内容 */}
								{isShowApplyDomV2 ? (
									<ApplyDomV2
										showType={showType}
										technologyReply={baseData?.technologyReply}
										checkEditPermission={checkEditPermission}
										replyType={1}
										handleReply={handleReply}
										isAllDisabled={false}
										setOtherSJBOpen={setOtherSJBOpen}
										setSJBOpen={setSJBOpen}
										onVariablesMapChange={onVariablesMapChange}
									></ApplyDomV2>
								) : (
									<ApplyDom
										isReplyForm={isReplyForm}
										showType={showType}
										replyForm={replyForm}
										checkEditPermission={checkEditPermission}
										permissionKey={permissionKey}
										technologyReply={baseData?.technologyReply}
										techReplyForm={techReplyForm}
										setSJBOpen={setSJBOpen}
										replyType={1}
										// 商技部已录入答复内容, 不可以切换选项
										needTechReplyCanChange={!baseData?.technologyReplySjbVO}
										// 需要商技部答复，且有商技部编辑权限的时候不能编辑（）
										isAllDisabled={
											baseData?.technologyReply?.needTechReply === 1 &&
											checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit
										}
									></ApplyDom>
								)}

								{/* 商技部答复内容 需要商技部答复，且允许查看时显示 */}
								{SJBOpen && checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.check && (
									<ApplyDom
										isReplyForm={commerceIsReplyForm}
										showType={showType}
										replyForm={commerceReplyForm}
										permissionKey={permissionKey}
										checkEditPermission={checkEditPermission}
										technologyReply={baseData?.technologyReplySjbVO}
										techReplyForm={commerceTechReplyForm}
										replyType={2}
										isAllDisabled={
											!checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit
										}
									></ApplyDom>
								)}
								{/* 商经部其他科室答复 */}
								{otherSJBOpen && checkEditPermission?.deliveryReply?.internalReplyContent?.check && (
									<ApplyDomV2
										showType={showType}
										technologyReply={baseData?.technologyReply}
										checkEditPermission={checkEditPermission}
										replyType={4}
										handleReply={handleReply}
										isAllDisabled={false}
										otherHandleReply={otherHandleReply}
										setOtherSJBOpen={setOtherSJBOpen}
									></ApplyDomV2>
								)}
								{showType !== 'see' ||
								(showType === 'see' && baseData?.technologyReply?.replyContent) ? (
									<ApplyDom
										isReplyForm={isReplyForm}
										showType={showType}
										replyForm={replyForm}
										checkEditPermission={checkEditPermission}
										permissionKey={permissionKey}
										technologyReply={baseData?.technologyReply}
										techReplyForm={techReplyForm}
										setSJBOpen={setSJBOpen}
										replyType={3}
										// 商技部已录入答复内容, 不可以切换选项
										needTechReplyCanChange={!baseData?.technologyReplySjbVO}
										// 有商技部编辑权限，或者 有是否需要商技部编辑权限的时候不可编辑 或者 有转给其他科室答复编辑权限
										isAllDisabled={
											(checkEditPermission?.deliveryReply?.needTechReply?.edit && SJBOpen) ||
											checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit ||
											checkEditPermission?.deliveryReply?.businessInternalInstruction?.edit
										}
									></ApplyDom>
								) : (
									<></>
								)}

								{/* {showType == 'approve' &&
                            <>
                                <TitleBar label={'答复内容'}></TitleBar>
                                <FormRender
                                    ref={replyForm}
                                    schema={replySchema(permissionKey)}
                                ></FormRender>
                            </>
                        }
                        {showType !== 'approve' && baseData.technologyReply &&
                            <>
                                <TitleBar label={'答复内容'}></TitleBar>
                                <FormDetail columns={answerColumns(permissionKey)} datas={baseData.technologyReply} />
                            </>
                        } */}
								{/* <TitleBar label={'答复进度'}></TitleBar>
							<AnswerTable processKey={consultData?.processKey} businessId={consultData?.id}></AnswerTable> */}
							</div>
						</>
					)}
				</div>
				{showEvaluationDom && evaluationDom}
				<TransferModal
					width={600}
					{...transferModal}
					onCancel={() => setTransferModal({ open: false })}
					closeDrawer={() => {
						setOtherDrawer && setOtherDrawer({ open: false })
						getPageList && getPageList()
					}}
					taskId={taskId ?? ''}
				></TransferModal>
			</div>
		</>
	)
}
