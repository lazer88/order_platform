import { ParamsProps } from "@/components/approval/interface"
import { IConsultTechnology, IProductTechnologyParams, IProjectDetail, ITechnologyReplyPricingDTOS, ITechnologySubmit, TechnologyReplyDTO } from "./interface"
import { IResponseData } from "../../login/interface"
import { FormInstance, message, Table } from "@shared/deps/antd"
import { SetState } from "@shared/deps/ahooks"
import { FormInstance as FormRenderInstance } from "@/components/form-render"
import { warningColumns } from "./config"


// 对file格式化传参
export const setEndFile = (file?: { name: string; src: string }[]) => {
    return (file && file?.length > 0) ? JSON.stringify(
        file?.map((v: { name: string; src: string }) => ({
            fileName: v.name,
            fileUrl: v.src
        }))
    ) : undefined
}

// 答复内容数据处理
export const setReplyData = (consultRes: any, id?: number | string) => {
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
        selectionReport: setEndFile(selectionReport),
        series: consultRes?.series,
        technologyConsultReplyType: consultRes?.technologyConsultReplyType,
        file: setEndFile(consultRes?.file),
        replyContent: consultRes?.replyContent,
        internalReplyContent: consultRes?.internalReplyContent,
        internalFile: setEndFile(consultRes?.internalFile),
    }
    return endParams
}

// 工具函数：检查报废物料警告
const checkScrappedMaterials = (materialLists: any[][]) => {
    const warningList: any[] = []
    
    materialLists.forEach(list => {
        if (!list?.length) return
        
        list.forEach(item => {
            if (item?.warningMsg === '已报废') {
                warningList.push(item)
            }
        })
    })
    
    return warningList
}

// 工具函数：根据权限过滤参数
export const filterParamsByPermission = (
    params: IProductTechnologyParams,
    checkEditPermission: Record<string, Record<string, { check: boolean; edit?: boolean; name?: string }>>,
    firstNeed?: boolean
) => {
    const result = { ...params }

    // 过滤商经部答复节点权限
    Object.keys(checkEditPermission.deliveryReply || {}).forEach(key => {
        if (checkEditPermission.deliveryReply[key].edit === false) {
            if (result.technologyReplyDTO) {
                delete result.technologyReplyDTO[key as keyof TechnologyReplyDTO]
            }
            if (result.technologyReplySjbDTO) {
                delete result.technologyReplySjbDTO[key as keyof TechnologyReplyDTO]
            }
        }
    })

    // 过滤商技部编辑权限
    Object.keys(checkEditPermission.technologyReplySjbVO || {}).forEach(key => {
        if (checkEditPermission.technologyReplySjbVO[key].edit === false) {
            delete result.technologyReplySjbDTO
            delete result.technologyReplyPricingSjbDTOS
        }
    })

    // 过滤核价物料权限
    Object.keys(checkEditPermission.technologyReplyPricingDTOS || {}).forEach(key => {
        if (checkEditPermission.technologyReplyPricingDTOS[key].edit === false) {
            delete result.technologyReplyPricingDTOS
            delete result.technologyReplyPricingSjbDTOS
        }
    })

    // 检查是否需要显示报废物料警告
    if (firstNeed) return {result, warningList: []}

    const warningList = checkScrappedMaterials([
        result.technologyReplyPricingDTOS || [],
        result.technologyReplyPricingSjbDTOS || []
    ])

    return { result, warningList }
}

const oldSubmit = async (params: ITechnologySubmit) => {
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
                    addConsultValue.file = setEndFile(addConsultValue?.file)
                }
                const remarkValue = isRemark ? await addConsultForm?.current?.validateFields() : undefined
                const remarkSjbValue = isRemarkSjb ? await commerceAddConsultForm?.current?.validateFields() : undefined
                
                // 构建商技部答复DTO
                const buildTechnologyReplySjbDTO = () => {
                    const sjbData = setReplyData({
                        ...SJBConsultRes,
                        technologyConsultReplyType: technologyConsultReplyTypeSjb,
                        ...remarkSjbValue
                    }, state?.id);
                    
                    return sjbData ? { ...sjbData } : undefined;
                };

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
                        businessFile: setEndFile(businessValue?.businessFile),
                        // 答复方式
                        technologyConsultReplyType: technologyConsultReplyType?.[0],
                        // 商经部最终答复销售公司添加字段
                        ...addConsultValue
                    },
                    // 商技部有编辑权限的时候，商经部数据不传
                    technologyReplyPricingDTOS: checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit ? undefined : replyPricing?.materialDetailList?.map((item: any) => ({
                        ...item,
                        createdTime: undefined,
                        updatedTime: undefined
                    })),
                    // technologyReplyPricingDTOS: replyPricing?.materialDetailList ? replyPricing?.materialDetailList : technologyReplyPricingDTOS?.pricingReplies,
                    technologyReplySjbDTO: buildTechnologyReplySjbDTO(),
                    technologyReplyPricingSjbDTOS: SJBReplyPricing?.materialDetailList ? SJBReplyPricing?.materialDetailList?.map((item: any) => ({
                        ...item,
                        createdTime: undefined,
                        updatedTime: undefined
                    })) : technologyReplyPricingSJBDTOS?.pricingReplies?.map((item: any) => ({
                        ...item,
                        createdTime: undefined,
                        updatedTime: undefined
                    })),
                }

                // 商经部核价物料信息，若只有一个type = '3'，没有生产用编码和数量，传空
                if (endParams?.technologyReplyPricingDTOS?.length === 1 && !endParams?.technologyReplyPricingDTOS?.[0]?.code && !endParams?.technologyReplyPricingDTOS?.[0]?.qty) {
                    endParams.technologyReplyPricingDTOS = []
                }
                 // 根据权限过滤参数
                const { result: filteredParams, warningList } = filterParamsByPermission(
                    endParams,
                    checkEditPermission,
                    firstNeed
                )
                endParams = filteredParams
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