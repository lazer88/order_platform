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
	const { onUpdateConfig, state, setOtherDrawer, getPageList, AContext } = props
	// 商经部
	const commerceEconomics = {
		isReplyForm: useRef<FormInstance>(null),
		replyForm: useRef<FormInstance>(null),
		techReplyForm: useRef<FormInstance>(null),

		handleReply: useRef<FormInstance>(null),        // 直代签商经部处理 商经部答复内容
        otherHandleReply: useRef<FormInstance>(null)    // 直代签商经部处理 商经部其他科室答复内容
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
	const { toggle, onAsyncInit, onParamsHandler, onCancel, onSetApprovalState, onVariablesMapChange } = useContext(AContext)
	const [isOpp, setIsOpp] = useBoolean(true)
	const [baseData, setBaseData] = useState<any>({})
	const [opptyData, setOpptyData] = useState<any>({})
	const [cateOptions] = useCategoryOptions()
	const [submitLoading, setSubmitLoading] = useBoolean(false)
	const [permissionKey, setPermissionKey] = useState<IOpptyPermissionKeyRes>({
		invisibleFieldTags: [],
		uneditableFieldTags: []
	}) //列表字段不可查看和不可编辑权限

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

	const applyV2SetState = (technologyReply: any, technologyReplySjbVO: { replyContent?: string, file?: string } ) => {
        const { needTechReply, businessInstruction, businessFile, businessInternalInstruction, businessInternalFile, internalReplyContent, internalFile } = technologyReply || {}
        const endNeedTechReply = needTechReply === 3 ? [1, 2] : [needTechReply]
        handleReply?.current?.setValues({
            // 有值情况下，3要赋值成[1, 2]，1 或者 2赋值成数组，没有直接用undefined，不然会默认赋值[]，导致跳过必填校验
            needTechReply: needTechReply ? (needTechReply === 3 ? [1, 2] : [needTechReply]) : undefined,
            businessInstruction: businessInstruction,
            businessFile: changeFileValue(businessFile),
            businessInternalInstruction: businessInternalInstruction,
            businessInternalFile: changeFileValue(businessInternalFile),
        })
        
        if(endNeedTechReply?.includes?.(2)){
            setOtherSJBOpen && setOtherSJBOpen?.(true)
        }else{
            setOtherSJBOpen && setOtherSJBOpen?.(false)
        }
        if(endNeedTechReply?.includes?.(1)){
            setSJBOpen && setSJBOpen?.(true)
        }else{
            setSJBOpen && setSJBOpen?.(false)
        }
        otherHandleReply?.current?.setValues({
            internalReplyContent: internalReplyContent,
            internalFile: changeFileValue(internalFile),
        })
		setSJBValue(technologyReplySjbVO)
    }

	const setSJBValue = ((technologyReplySjbVO: { replyContent?: string, file?: string }) => {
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
	})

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
				{/* // 总部代签 总部参与方式 = 总部直签 | 总部代签 | 总部直签工程商; 总部参与方式 !== 销售公司直接操作 1130版本之前的用销售公司的逻辑，不为1130的才可用直代签*/}
				// const openV2 = (res2?.data?.participationMode && ![4]?.includes(res2?.data?.participationMode)) && !res?.data?.consultTechnology?.remark?.includes('20251130')
				const mode = res2?.data?.participationMode;
				const isNotMode4 = mode != null && ![4].includes(mode);
				const hasNoMagicRemark = !res?.data?.consultTechnology?.remark?.includes('20251130');
				const openV2 = isNotMode4 && hasNoMagicRemark;

                setIsShowApplyV2(openV2)
				if(openV2){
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
                businessInternalInstruction: { check: true, edit: true },	// 转给商经部其他科室内容
                businessInternalFile: { check: true, edit: true },	// 转给商经部其他科室附件

                internalReplyContent: { check: true, edit: true },	// 商经部其他科室答复
                internalFile: { check: true, edit: true },	// 商经部其他科室附件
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

	const oldSubmit = async () => {
		onParamsHandler?.().then(async params => {
			const { actionType } = params
			let replyRes: any = {}
			let isSave = true
			// 是否需要商技部答复
			/**
			 * 选择是，只能选转给技术部答复，选其他提示 "当前咨询单需商技部答复，审批动作需要选择转给技术部答复"
			 * 选择否，只能选同意和驳回给用户，选转给技术部答复则提示 "当前咨询单无需商技部答复，审批动作不可选择转给技术部答复"
			 */
			const actionNameIsSave = (isReply: number) => {
				const actionName = params?.actionName // 提取重复使用的变量
				// 是否为旧版本
				const isOld = baseData?.remark?.includes('20251030')

				// 需要技术部答复但未选择正确动作
				if (isReply === 1 && actionName !== '转给技术部答复' && isOld) {
					message.error('当前咨询单需商技部答复，审批动作需要选择转给技术部答复')
					return false
				}

				// 无需技术部答复但选择了技术部动作
				if (isReply === 0 && actionName === '转给技术部答复' && isOld) {
					message.error('当前咨询单无需商技部答复，审批动作不可选择转给技术部答复')
					return false
				}

				return true
			}
			const isReply = await isReplyForm?.current?.validateFields()
			// 是否需要商技部答复没有编辑权限的话，跳过这块，只有商经部答复节点需要这个判断，只有这个节点有是否需要商技部答复编辑权限  或 到了商技部编辑，有商技部编辑权限
			isSave = !checkEditPermission?.deliveryReply?.needTechReply?.edit
				? true
				: actionNameIsSave(isReply?.needTechReply)
			if (!isSave) {
				return false
			}

			// 需要商技部答复，而且是否需要商技部答复有编辑权限的话,不校验，只有商经部答复节点需要这个判断，只有这个节点有是否需要商技部答复编辑权限
			const needTechReply =
				(isReply?.needTechReply === 1 && checkEditPermission?.deliveryReply?.needTechReply?.edit) ||
				checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit

            let obj: any = {
                ...params,
                id: state?.id,
                actTaskHandleDTO: {
                    ...params,
                    variablesMap: {
                        // 流程节点，商经部答复：1 转商技部答复：2 转商经部其他科室答复：3 驳回给用户：4；needTechReply为是否需要商技部答复， 是为1传2，为0传1
                        replyOption: isReply?.needTechReply === 1 ? 2 : 1,
                        // 流程需要塞一个没有意义的值
                        technologyConsultReplyType: 0,
                        // 流程需要加咨询类型，2为其他技术咨询
                        consultType: 2
                    }
                },
                // technologyReplyDTO,
                // technologyReplySjbDTO
            }

			// 1 通过 2驳回 不传回复内容 转给技术部答复要传
			if (actionType == 1 || params?.actionName === '转给技术部答复') {
				replyRes = needTechReply
					? await replyForm?.current?.getValues()
					: await replyForm?.current?.validateFields() // 回复内容
				// 商技部数据
				// 有编辑权限才直接校验
				// const SJBConsultRes = await commerceReplyForm?.current?.validateFields()
				const SJBConsultRes = !checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.check
					? await commerceReplyForm?.current?.getValues()
					: await commerceReplyForm?.current?.validateFields()

				// 商经部添加字段数据
				const businessValue = needTechReply ? await techReplyForm?.current?.validateFields() : undefined

				const technologyReplyDTO = {
					file:
						replyRes?.file?.length > 0
							? JSON.stringify(
									replyRes?.file?.map((v: { name: any; src: any }) => ({
										fileName: v.name,
										fileUrl: v.src
									}))
							  )
							: undefined,
					replyContent: replyRes?.replyContent,
					// 商经部内容
					needTechReply: isReply?.needTechReply,
					businessInstruction: businessValue?.businessInstruction,
					businessFile: JSON.stringify(
						businessValue?.businessFile?.map((v: { name: string; src: string }) => ({
							fileName: v.name,
							fileUrl: v.src
						}))
					)
				}
				const technologyReplySjbDTO = {
					file:
						SJBConsultRes?.file?.length > 0
							? JSON.stringify(
									SJBConsultRes?.file?.map((v: { name: any; src: any }) => ({
										fileName: v.name,
										fileUrl: v.src
									}))
							  )
							: undefined,
					replyContent: SJBConsultRes?.replyContent
				}
				// 商技部有编辑权限的时候，商经部数据不传
				obj.technologyReplyDTO = checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit
					? undefined
					: technologyReplyDTO
				obj.technologyReplySjbDTO = technologyReplySjbDTO
			}

			// 没有编辑权限不传参
			for (let i in checkEditPermission.deliveryReply) {
				if (checkEditPermission.deliveryReply[i].edit === false) {
					if (obj.technologyReplyDTO) {
						obj.technologyReplyDTO[i] = undefined
					}
				}
			}

			// 商技部没有编辑权限，商技部数据不传
			for (let i in checkEditPermission.technologyReplySjbVO) {
				if (checkEditPermission.technologyReplySjbVO[i].edit === false) {
					// if(obj.technologyReplySjbDTO){
					obj.technologyReplySjbDTO = undefined
					// }
				}
			}

			onSetApprovalState?.({ submit: true })
			setSubmitLoading.on()
			consultApprove(obj)
				.then(() => {
					message.success('审批成功')
					setOtherDrawer && setOtherDrawer({ open: false })
					getPageList && getPageList()
					setSubmitLoading.off()
				})
				.catch(() => {
					onSetApprovalState?.({ submit: false })
					setSubmitLoading.off()
				})
		})
	}

	const applyDomV2Submit = async () => {
		onParamsHandler?.().then(async params => {
			const { actionType } = params
			let replyRes: any = {}
			let isSave = true
			// 是否需要商技部答复
			/**
			 * 选择是，只能选转给技术部答复，选其他提示 "当前咨询单需商技部答复，审批动作需要选择转给技术部答复"
			 * 选择否，只能选同意和驳回给用户，选转给技术部答复则提示 "当前咨询单无需商技部答复，审批动作不可选择转给技术部答复"
			 */
			const actionNameIsSave = (isReply: number) => {
				const actionName = params?.actionName // 提取重复使用的变量
				// 是否为旧版本
				const isOld = baseData?.remark?.includes('20251030')

				// 需要技术部答复但未选择正确动作
				if (isReply === 1 && actionName !== '转给技术部答复' && isOld) {
					message.error('当前咨询单需商技部答复，审批动作需要选择转给技术部答复')
					return false
				}

				// 无需技术部答复但选择了技术部动作
				if (isReply === 0 && actionName === '转给技术部答复' && isOld) {
					message.error('当前咨询单无需商技部答复，审批动作不可选择转给技术部答复')
					return false
				}

				return true
			}
			// 驳回不校验
            const isReply = params?.actionType === 2 ? await handleReply?.current?.getValues() : await handleReply?.current?.validateFields()
			// 是否需要商技部答复没有编辑权限的话，跳过这块，只有商经部答复节点需要这个判断，只有这个节点有是否需要商技部答复编辑权限  或 到了商技部编辑，有商技部编辑权限
			isSave = !checkEditPermission?.deliveryReply?.needTechReply?.edit
				? true
				: actionNameIsSave(isReply?.needTechReply)
			if (!isSave) {
				return false
			}

			// 需要商技部答复，而且是否需要商技部答复有编辑权限的话,不校验，只有商经部答复节点需要这个判断，只有这个节点有是否需要商技部答复编辑权限
			const needTechReply =
				(isReply?.needTechReply?.length > 0 && checkEditPermission?.deliveryReply?.needTechReply?.edit) ||
				checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit

            let obj: any = {
                ...params,
                id: state?.id,
                actTaskHandleDTO: {
                    ...params,
                    variablesMap: {
                        // 流程节点，商经部答复：1 转商技部答复：2 转商经部其他科室答复：3 驳回给用户：4；needTechReply为是否需要商技部答复， 是为1传2，为0传1
                        replyOption: isReply?.needTechReply?.map((v: number) => v + 1)?.join(','),
                        // 流程需要塞一个没有意义的值
                        technologyConsultReplyType: 0,
                        // 流程需要加咨询类型，2为其他技术咨询
                        consultType: 2,
						// 总部参与方式
                        participationMode: opptyData?.participationMode
                    }
                },
                // technologyReplyDTO,
                // technologyReplySjbDTO
            }

			// 1 通过 2驳回 不传回复内容 转给技术部答复要传
			if (actionType == 1 || params?.actionName === '转给技术部答复') {
				replyRes = needTechReply
					? await replyForm?.current?.getValues()
					: await replyForm?.current?.validateFields() // 回复内容
				// 商技部数据
				// 有编辑权限才直接校验
				// const SJBConsultRes = await commerceReplyForm?.current?.validateFields()
				const SJBConsultRes = !checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.check
					? await commerceReplyForm?.current?.getValues()
					: await commerceReplyForm?.current?.validateFields()

				// 商经部添加字段数据
				// const businessValue = needTechReply ? await techReplyForm?.current?.validateFields() : undefined
				let isApplyV2Value = false 
                isApplyV2Value = checkEditPermission?.deliveryReply?.internalReplyContent?.edit === true ? true : false
				const applyV2Value = isApplyV2Value ? await otherHandleReply?.current?.validateFields() : undefined
				const technologyReplyDTO = {
					file:
						replyRes?.file?.length > 0
							? JSON.stringify(
									replyRes?.file?.map((v: { name: any; src: any }) => ({
										fileName: v.name,
										fileUrl: v.src
									}))
							  )
							: undefined,
					replyContent: replyRes?.replyContent,
					// 商经部内容
					needTechReply: checkTechReply(isReply?.needTechReply),
					businessInstruction: isReply?.businessInstruction,
					businessFile: JSON.stringify(
						isReply?.businessFile?.map((v: { name: string; src: string }) => ({
							fileName: v.name,
							fileUrl: v.src
						}))
					),
					businessInternalInstruction: isReply?.businessInternalInstruction,
					businessInternalFile: JSON.stringify(
						isReply?.businessInternalFile?.map((v: { name: string; src: string }) => ({
							fileName: v.name,
							fileUrl: v.src
						}))
					),
					internalReplyContent: applyV2Value?.internalReplyContent,
					internalFile: applyV2Value?.internalFile?.length > 0 ? JSON.stringify(
						applyV2Value?.internalFile?.map((v: { name: string; src: string }) => ({
							fileName: v.name,
							fileUrl: v.src
						}))
					) : undefined,
				}
				const technologyReplySjbDTO = {
					file:
						SJBConsultRes?.file?.length > 0
							? JSON.stringify(
									SJBConsultRes?.file?.map((v: { name: any; src: any }) => ({
										fileName: v.name,
										fileUrl: v.src
									}))
							  )
							: undefined,
					replyContent: SJBConsultRes?.replyContent
				}
				// 商技部有编辑权限的时候，商经部数据不传
				obj.technologyReplyDTO = checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit
					? undefined
					: technologyReplyDTO
				obj.technologyReplySjbDTO = technologyReplySjbDTO
			}

			// 没有编辑权限不传参
			for (let i in checkEditPermission.deliveryReply) {
				if (checkEditPermission.deliveryReply[i].edit === false) {
					if (obj.technologyReplyDTO) {
						obj.technologyReplyDTO[i] = undefined
					}
				}
			}

			// 商技部没有编辑权限，商技部数据不传
			for (let i in checkEditPermission.technologyReplySjbVO) {
				if (checkEditPermission.technologyReplySjbVO[i].edit === false) {
					// if(obj.technologyReplySjbDTO){
					obj.technologyReplySjbDTO = undefined
					// }
				}
			}

			onSetApprovalState?.({ submit: true })
			setSubmitLoading.on()
			consultApprove(obj)
				.then(() => {
					message.success('审批成功')
					setOtherDrawer && setOtherDrawer({ open: false })
					getPageList && getPageList()
					setSubmitLoading.off()
				})
				.catch(() => {
					onSetApprovalState?.({ submit: false })
					setSubmitLoading.off()
				})
		})
	}

	const handleSubmit = useMemoizedFn(async () => {
		isShowApplyDomV2 ? applyDomV2Submit() : oldSubmit()
	})

	useEffect(() => {
		if (onUpdateConfig && setOtherDrawer) {
			if (showType == 'approve') {
				onUpdateConfig({
					footer: (
						<Space className={modules['flex-end']}>
							<Button type="primary" ghost onClick={() => setOtherDrawer({ open: false })}>
								取消
							</Button>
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
	}, [onUpdateConfig, setOtherDrawer, submitLoading])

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
						<div style={{ display: 'flex'}}>
							<div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px', marginRight: '30px' }}>咨询子单号：{baseData?.technologyItem?.code ?? '--'}</div>
							<div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px' }}>咨询单号：{baseData?.code ?? '--'}</div>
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
					<FormDetail
						labelStyle={{ fontWeight: 'bold' }}
						columns={opptyColumns(dict, isOpp)}
						datas={{ ...opptyData, ...baseData }}
					/>
					<div style={{ marginBottom: '45px' }}></div>
					<TitleBar label={'咨询信息'}></TitleBar>
					<div className={modules['card']}>
						<TitleBar label={'产品信息'}></TitleBar>
						<FormDetail labelStyle={{ fontWeight: 'bold' }} columns={productColumns()} datas={baseData} />
						{baseData?.technologyItem && (
							<>
								{' '}
								<TitleBar label={'咨询内容'}></TitleBar>
								<FormDetail
									labelStyle={{ fontWeight: 'bold' }}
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
								{
									isShowApplyDomV2 ? <ApplyDomV2
										showType={showType}
										technologyReply={baseData?.technologyReply}
										checkEditPermission={checkEditPermission}
										replyType={1}
										handleReply={handleReply}
										isAllDisabled={false}
										setOtherSJBOpen={setOtherSJBOpen}
										setSJBOpen={setSJBOpen}
										onVariablesMapChange={onVariablesMapChange}
									></ApplyDomV2> : <ApplyDom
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
								}
								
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
								{
									otherSJBOpen && checkEditPermission?.deliveryReply?.internalReplyContent?.check && <ApplyDomV2
										showType={showType}
										technologyReply={baseData?.technologyReply}
										checkEditPermission={checkEditPermission}
										replyType={4}
										handleReply={handleReply}
										isAllDisabled={false}
										otherHandleReply={otherHandleReply}
										setOtherSJBOpen={setOtherSJBOpen}
									></ApplyDomV2>
								}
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
			</div>
		</>
	)
}
