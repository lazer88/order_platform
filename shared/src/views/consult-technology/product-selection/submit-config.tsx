import { ParamsProps } from "@/components/approval/interface"
import { IConsultTechnology, IProductTechnologyParams, IProjectDetail, ITechnologyReplyPricingDTOS, TechnologyReplyDTO } from "./interface"
import { IResponseData } from "../../login/interface"
import { FormInstance, message, Table } from "@shared/deps/antd"
import { SetState } from "@shared/deps/ahooks"
import { FormInstance as FormRenderInstance } from "@/components/form-render"
import { warningColumns } from "./config"


interface IOldSubmit  {
    onParamsHandler: (() => Promise<ParamsProps>) | undefined
    setBtnLoading: React.Dispatch<React.SetStateAction<boolean>>
    technologyApprovalCompleteTask: (data: object) => Promise<IResponseData<any>>
    setProjectOpen: SetState<{
        open: boolean
    }>
    onReset: () => void
    consultTechnology?: IConsultTechnology
    isReplyForm: React.RefObject<FormRenderInstance>
    checkEditPermission: Record<string, Record<string, {
        check: boolean;
        edit?: boolean;
        name?: string;
    }>>
    commerceReplyMethod: React.RefObject<FormRenderInstance>
    replyMethod: React.RefObject<FormRenderInstance>
    projectDetail?: IProjectDetail
    detail: { id: number | string }
    consultForm: React.RefObject<FormRenderInstance>
    pricingingform: FormInstance<any>
    commerceConsultForm: React.RefObject<FormRenderInstance>
    pricingingSJBform: FormInstance<any>
    techReplyForm: React.RefObject<FormRenderInstance>
    addConsultForm: React.RefObject<FormRenderInstance>
    SJBOpen: boolean
    commerceAddConsultForm: React.RefObject<FormRenderInstance>
    state: {
        id: number | string
        processInstanceId?: string
    }
    technologyReplyPricingSJBDTOS: {
        pricingReplies: ITechnologyReplyPricingDTOS[];
    } | undefined
    setModalData: SetState<{
        visible: boolean;
        title: string;
        onCancel: () => void;
        description: string;
        content: JSX.Element;
        warningMsg: string;
        tableContent: JSX.Element;
        onConfirm: () => void;
    }>
}

// 答复内容数据处理
const setReplyData = (consultRes: any, id?: number | string) => {
	console.log(consultRes, 'consultRes')
	if (!consultRes) {
		return undefined
	}
	let selectionReport = consultRes?.selectionReport ?? []
	let endParams = consultRes
	endParams = {
		applicationModel: consultRes?.applicationModel?.commodityModel || consultRes?.applicationModel?.value,
		applicationModelCommodityId: consultRes?.applicationModel?.commodityId,
		categoryId: consultRes?.referenceModel?.category,
		consultOrderDeliveryId: id,
		instruction: consultRes?.instruction,
		productType: consultRes?.productType,
		// 生产编码id
		productionCodeId: consultRes?.referenceModel?.productionCodeId,
		referenceModel: consultRes?.referenceModel?.commodityModel ? consultRes?.referenceModel?.commodityModel : consultRes?.referenceModel?.value,
		referenceModelCommodityId: consultRes?.referenceModel?.commodityId,
		referenceModelMaterialCode: consultRes?.referenceModel?.commodityCode ? (consultRes?.referenceModel?.productionCode
			? consultRes?.referenceModel?.commodityCode +
			'/' +
			consultRes?.referenceModel?.productionCode
			: consultRes?.referenceModel?.commodityCode) : consultRes?.referenceModelMaterialCode, //顶码或子码
		selectionReport: selectionReport?.length > 0 ? JSON.stringify(
			selectionReport?.map((v: { name: string; src: string }) => ({
				fileName: v.name,
				fileUrl: v.src
			}))
		) : undefined,
		series: consultRes?.series,
		technologyConsultReplyType: consultRes?.technologyConsultReplyType,
		file: consultRes?.file?.length > 0 ? JSON.stringify(
			consultRes?.file?.map((v: { name: string; src: string }) => ({
				fileName: v.name,
				fileUrl: v.src
			}))
		) : undefined,
		replyContent: consultRes?.replyContent,
		internalReplyContent: consultRes?.internalReplyContent,
		internalFile: consultRes?.internalFile?.length > 0 ? JSON.stringify(
			consultRes?.internalFile?.map((v: { name: string; src: string }) => ({
				fileName: v.name,
				fileUrl: v.src
			}))
		) : undefined,
	}
	console.log(endParams);
	
	return endParams
}

const oldSubmit = async (params: IOldSubmit) => {
    const { 
        onParamsHandler, 
        setBtnLoading, 
        technologyApprovalCompleteTask, 
        setProjectOpen,
        onReset,
        consultTechnology,
        isReplyForm,
        checkEditPermission,
        commerceReplyMethod,
        replyMethod,
        projectDetail,
        detail,
        consultForm,
        pricingingform,
        commerceConsultForm,
        pricingingSJBform,
        techReplyForm,
        addConsultForm,
        SJBOpen,
        commerceAddConsultForm,
        state,
        technologyReplyPricingSJBDTOS,
        setModalData
    } = params || {}
        onParamsHandler?.().then(async params => {
            const approveMethod = (endParams: IProductTechnologyParams) => {
                setBtnLoading(true)
                technologyApprovalCompleteTask(endParams).then(({ data }) => {
                    setBtnLoading(false)
                    message.success('审批成功')
                    setProjectOpen({ open: false })
                    onReset()
                }).catch((e) => {
                    console.log(e);
                    setBtnLoading(false)
                })
            }
            let endParams: IProductTechnologyParams = {}
            let isSave = true
            // 是否需要商技部答复 
            /**
             * 选择是，只能选转给技术部答复，选其他提示 "当前咨询单需商技部答复，审批动作需要选择转给技术部答复"
             * 选择否，只能选同意和驳回给用户，选转给技术部答复则提示 "当前咨询单无需商技部答复，审批动作不可选择转给技术部答复"
             */
            const actionNameIsSave = (isReply: number) => {
                const actionName = params?.actionName; // 提取重复使用的变量
                // 是否为旧版本
                const isOld = consultTechnology?.remark?.includes('20251030')
                
                // // 需要技术部答复但未选择正确动作
                if (isReply === 1 && actionName !== "转给技术部答复" && isOld) {
                    message.error('当前咨询单需商技部答复，审批动作需要选择转给技术部答复');
                    return false;
                }

                // 无需技术部答复但选择了技术部动作
                if (isReply === 0 && actionName === "转给技术部答复" && isOld) {
                    message.error('当前咨询单无需商技部答复，审批动作不可选择转给技术部答复');
                    return false;
                }

                return true;
            };
            const isReply = await isReplyForm?.current?.validateFields()
            // 是否需要商技部答复没有编辑权限的话，跳过这块，只有商经部答复节点需要这个判断，只有这个节点有是否需要商技部答复编辑权限
            isSave = !checkEditPermission?.deliveryReply?.needTechReply?.edit ? true : actionNameIsSave(isReply?.needTechReply)
            if (!isSave) {
                return false
            }

            let isRemark = false
            let isRemarkSjb = false
            const technologyConsultReplyTypeSjb =  commerceReplyMethod?.current?.getValueByPath?.('technologyConsultReplyTypeSjb')
            if([2, 3]?.includes(technologyConsultReplyTypeSjb)){
                isRemarkSjb = true
            }
            const technologyConsultReplyType =  replyMethod?.current?.getValueByPath?.('technologyConsultReplyType') || []
            if(technologyConsultReplyType?.some((item: number) => [2, 3].includes(item))){
                isRemark = true
            }

            // 驳回不校验表单数据，也不传表单数据
            if (params?.actionType === 2 && params?.actionName !== "转给技术部答复") {
                endParams = {
                    actTaskHandleDTO: { ...params, variablesMap: {
                        // 流程节点，商经部答复：1 转商技部答复：2 转商经部其他科室答复：3 驳回给用户：4；needTechReply为是否需要商技部答复， 是为1传2，为0传1
                        replyOption: isReply?.needTechReply === 1 ? 2 : 1,
                        // 需要商技部答复，传technologyConsultReplyTypeSjb，不需要商技部答复，传technologyConsultReplyType
                        technologyConsultReplyType: isReply?.needTechReply === 1 ? technologyConsultReplyTypeSjb : technologyConsultReplyType?.[0],
                        // 流程需要加咨询类型，1为产品选型
                        consultType: 1,
                        // 总部参与方式
                        participationMode: projectDetail?.participationMode
                    } },
                    id: detail?.id,
                }
            } else {
                // 在商经部节点 需要商技部答复
                const firstNeed = isReply?.needTechReply === 1 && checkEditPermission?.deliveryReply?.needTechReply?.edit
                // 需要商技部答复，而且是否需要商技部答复有编辑权限的话,不校验，只有商经部答复节点需要这个判断，只有这个节点有是否需要商技部答复编辑权限  或 到了商技部编辑，有商技部编辑权限
                const needTechReply = firstNeed || checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit
                // 原来的产品选型数据
                const [consultRes, replyPricing] = await Promise.all([
                    needTechReply    // 商经部第一个节点现在不用校验了 250918  // 第一个节点选否要校验 250929
                        ? consultForm?.current?.getValues()
                        : consultForm?.current?.validateFields(),
                    needTechReply    // 商经部第一个节点现在不用校验了 250918  // 第一个节点选否要校验 250929
                        ? pricingingform?.getFieldsValue()
                        : pricingingform?.validateFields()
                ]);

                // 商技部数据
                // 有编辑权限才直接校验
                const [SJBConsultRes, SJBReplyPricing] = await Promise.all([
                    !checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit
                        ? commerceConsultForm?.current?.getValues()
                        : commerceConsultForm?.current?.validateFields(),
                    !checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit
                        ? pricingingSJBform?.getFieldsValue()
                        : pricingingSJBform?.validateFields()
                ]);
                // const SJBConsultRes = await commerceConsultForm?.current?.validateFields()
                // const SJBReplyPricing = await pricingingSJBform?.validateFields()

                // 商经部添加字段数据
                const businessValue = needTechReply
                    ? await techReplyForm?.current?.validateFields()
                    : undefined;
                // const materialDetailList = replyPricing?.materialDetailList
                // 产品机型为"标准机"的时候，不用校验核价方案必须同时存在参考机型和增加物料/减少物料
                // 11.7 这次要把这个逻辑扩大到 产品类型不管是 标准机，衍生机，还是全新机型，核价加减物料都不用必须填写
                // const productTypeList = ['1', '2', '3']
                // if(!productTypeList?.includes(consultRes?.productType)  && materialDetailList?.length < 2 ){
                //     const text = '核价方案必须同时存在参考机型和增加物料/减少物料'
                //     setErrorText(text)
                //     message.error(text)
                //     return
                // }else{
                //     setErrorText('')
                // }
                // let file = consultRes?.selectionReport ?? []
                // 商经部答复销售公司添加字段 商经部答复选否，商技部可编辑的时候都要编辑
                const addUnValida = (checkEditPermission?.deliveryReply?.needTechReply?.edit && SJBOpen) || checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit

                const addConsultValue = !addUnValida && await addConsultForm?.current?.validateFields()
                if (!addUnValida) {
                    addConsultValue.file = addConsultValue?.file?.length > 0 ? JSON.stringify(
                        addConsultValue?.file?.map((v: { name: string; src: string }) => ({
                            fileName: v.name,
                            fileUrl: v.src
                        }))
                    ) : undefined
                }

                
                
                const remarkValue = isRemark ? await addConsultForm?.current?.validateFields() : undefined
                const remarkSjbValue = isRemarkSjb ? await commerceAddConsultForm?.current?.validateFields() : undefined
                
                endParams = {
                    actTaskHandleDTO: { ...params, variablesMap: {
                        // 流程节点，商经部答复：1 转商技部答复：2 转商经部其他科室答复：3 驳回给用户：4；needTechReply为是否需要商技部答复， 是为1传2，为0传1
                        replyOption: isReply?.needTechReply === 1 ? 2 : 1,
                        // 需要商技部答复，传technologyConsultReplyTypeSjb，不需要商技部答复，传technologyConsultReplyType
                        technologyConsultReplyType: isReply?.needTechReply === 1 ? technologyConsultReplyTypeSjb : technologyConsultReplyType?.[0],
                        // 流程需要加咨询类型，1为产品选型
                        consultType: 1,
                        // 总部参与方式
                        participationMode: projectDetail?.participationMode
                    } },
                    id: detail?.id,
                    // 商技部有编辑权限的时候，商经部数据不传
                    technologyReplyDTO: checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit ? undefined : {
                        ...setReplyData({...consultRes, 
                            // 答复方式要提交的字段
                        ...remarkValue}, state?.id),
                        // 商经部内容
                        needTechReply: isReply?.needTechReply,
                        businessInstruction: businessValue?.businessInstruction,
                        businessFile: JSON.stringify(
                            businessValue?.businessFile?.map((v: { name: string; src: string }) => ({
                                fileName: v.name,
                                fileUrl: v.src
                            }))
                        ),
                        // 答复方式
                        technologyConsultReplyType: technologyConsultReplyType?.[0],
                        // 商经部最终答复销售公司添加字段
                        ...addConsultValue
                    },
                    // 商技部有编辑权限的时候，商经部数据不传
                    technologyReplyPricingDTOS: checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit ? undefined : replyPricing?.materialDetailList,
                    // technologyReplyPricingDTOS: replyPricing?.materialDetailList ? replyPricing?.materialDetailList : technologyReplyPricingDTOS?.pricingReplies,
                    technologyReplySjbDTO: setReplyData({...SJBConsultRes,
                        // 答复方式
                        technologyConsultReplyType: technologyConsultReplyTypeSjb,
                        // 答复方式要提交的字段
                        ...remarkSjbValue
                    }, state?.id) ? {
                        ...setReplyData({...SJBConsultRes,
                        // 答复方式
                        technologyConsultReplyType: technologyConsultReplyTypeSjb,
                        // 答复方式要提交的字段
                        ...remarkSjbValue
                    }, state?.id),
                    } : undefined,
                    technologyReplyPricingSjbDTOS: SJBReplyPricing?.materialDetailList ? SJBReplyPricing?.materialDetailList : technologyReplyPricingSJBDTOS?.pricingReplies,
                }

                // 商经部核价物料信息，若只有一个type = '3'，没有生产用编码和数量，传空
                if (endParams?.technologyReplyPricingDTOS?.length === 1 && !endParams?.technologyReplyPricingDTOS?.[0]?.code && !endParams?.technologyReplyPricingDTOS?.[0]?.qty) {
                    endParams.technologyReplyPricingDTOS = []
                }
                // 没有编辑权限不传参
                for (let i in checkEditPermission.deliveryReply) {
                    if (checkEditPermission.deliveryReply[i].edit === false) {
                        if (endParams.technologyReplyDTO) {
                            endParams.technologyReplyDTO[i as keyof TechnologyReplyDTO] = undefined
                        }
                        if (endParams.technologyReplySjbDTO) {
                            endParams.technologyReplySjbDTO[i as keyof TechnologyReplyDTO] = undefined
                        }

                    }
                }
                // 没有商技部编辑权限，商技部数据不传
                for (let i in checkEditPermission.technologyReplySjbVO) {
                    if (checkEditPermission.technologyReplySjbVO[i].edit === false) {
                        endParams.technologyReplySjbDTO = undefined
                        endParams.technologyReplyPricingSjbDTOS = undefined
                    }
                }
                let warningList = []
                for (let i in checkEditPermission.technologyReplyPricingDTOS) {
                    if (checkEditPermission.technologyReplyPricingDTOS[i].edit === false) {
                        endParams.technologyReplyPricingDTOS = undefined
                        endParams.technologyReplyPricingSjbDTOS = undefined
                    }
                    else {
                        if (replyPricing?.materialDetailList?.length > 0) {
                            for (let item of replyPricing?.materialDetailList) {
                                // 已报废
                                if (item?.warningMsg === '已报废') {
                                    warningList.push(item)
                                }
                            }
                        }
                        if (SJBReplyPricing?.materialDetailList?.length > 0) {
                            for (let item of SJBReplyPricing?.materialDetailList) {
                                // 已报废
                                if (item?.warningMsg === '已报废') {
                                    warningList.push(item)
                                }
                            }
                        }

                    }
                }
                // 跳过商经部答复节点
                if (warningList?.length > 0 && !firstNeed) {
                    setModalData({
                        visible: true,
                        tableContent: <Table
                            columns={warningColumns}
                            dataSource={warningList}
                            pagination={false}
                        ></Table>,
                        onConfirm: () => {
                            setModalData({ visible: false })
                            approveMethod(endParams)
                        }
                    })
                    return false
                }
            }
            approveMethod(endParams)
        })
    }

    export { oldSubmit }