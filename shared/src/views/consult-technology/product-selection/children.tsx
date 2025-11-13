import TitleBar from "@/components/title-bar"
import { Button, Descriptions, Form, Space, Table, message } from '@shared/deps/antd'
import { DescripItem, IOpptyPermissionKeyRes, getShowByValue, projectInfo, searchTreeById, warningColumns } from "./config"
import { useContext, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import modules from './index.module.scss'
import FormRender, { FormInstance } from "@/components/form-render"
import { getCommodityCategoryTree, getOpptyProjectInfoDetail, technologyApprovalCompleteTask, viewTechnologicalConsult, checkTechnologicalConsult } from "@/api/consult/technical"
import dayjs from '@shared/deps/dayjs'
import { cloneDeep } from '@shared/deps/lodash'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { ICommodityApi, IConsultTechnology, IProductTechnologyParams, IProjectDetail, ISeriesTree, ITechnologyItem, ITechnologyReply, ITechnologyReplyPricingDTOS, PContextProps, TechnologyReplyDTO } from "./interface"
import { SetState } from '@shared/deps/ahooks'
import ApplyDom from "./components/apply-dom"
import ConfirmModal from "@shared/src/components/confirm-modal"
import { ACP } from './components/approval/interface'
import { IResponseData } from "../../login/interface"
import { getReferDetailTech } from "@/api/consult/order"

interface Item {
    key: string;
    name: string;
    age?: number;
    address: string;
}
interface IProps extends ICommodityApi {
    onUpdateConfig: SetState<Partial<PContextProps>>
    openType: 'check' | 'approve' | 'receive'
    detail: { id: number | string }
    state: {
        id: number | string
        processInstanceId?: string
    }
    onReset: () => void
    setProjectOpen: SetState<{
        open: boolean
    }>
    source?: string
    AContext: React.Context<Partial<ACP>>
    queryTaskFormFieldPermission: (data: any) => Promise<IResponseData<any>>
}

export enum REPLY_TYPE {
    /**核价物料信息vo*/
    PRICINGREPLIES = 'technologyReplyPricingDTOS',
}

export default function Index(props: IProps) {
    const { onUpdateConfig, openType, state, AContext, queryTaskFormFieldPermission, commodityPageForConsultOrderV2, commodityPageForConsultOrderV3 } = props
    // 商经部
    const commerceEconomics = {
        isReplyForm: useRef<FormInstance>(null),
        consultForm: useRef<FormInstance>(null),
        techReplyForm: useRef<FormInstance>(null),
        addConsultForm: useRef<FormInstance>(null),
        replyMethod: useRef<FormInstance>(null)     // 答复方式
    }
    const [pricingingform] = Form.useForm()
    const { isReplyForm, consultForm, techReplyForm, addConsultForm, replyMethod } = commerceEconomics
    // 商技部
    const commerceTechnical = {
        commerceIsReplyForm: useRef<FormInstance>(null),
        commerceConsultForm: useRef<FormInstance>(null),
        commerceReplyForm: useRef<FormInstance>(null),
        commerceAddConsultForm: useRef<FormInstance>(null),
        commerceReplyMethod: useRef<FormInstance>(null)     // 答复方式
    }
    const [pricingingSJBform] = Form.useForm()
    const { commerceIsReplyForm, commerceConsultForm, commerceReplyForm, commerceAddConsultForm, commerceReplyMethod } = commerceTechnical
    const { toggle, onAsyncInit, onParamsHandler, onCancel, onSetApprovalState, onVariablesMapChange } = useContext(AContext)
    const [projectDetail, setProjectDetail] = useState<IProjectDetail>()
    const [seriesName, setSeriesName] = useState('')
    // const { state } = useLocation()
    const [consultTechnology, setConsultTechnology] = useState<IConsultTechnology>()
    const [technologyItem, setTechnologyItem] = useState<ITechnologyItem>()
    const [technologyReply, setTechnologyReply] = useState<ITechnologyReply>()
    const [technologyReplyPricingDTOS, setTechnologyReplyPricingDTOS] = useState<{
        pricingReplies: ITechnologyReplyPricingDTOS[]
    }>()
    // 商技部答复内容
    const [technologyReplySjbVO, setTechnologyReplySjbVO] = useState<ITechnologyReply>()
    const [technologyReplyPricingSJBDTOS, setTechnologyReplyPricingSJBDTOS] = useState<{
        pricingReplies: ITechnologyReplyPricingDTOS[]
    }>()
    const [permissionKey, setPermissionKey] = useState<IOpptyPermissionKeyRes>({
        invisibleFieldTags: [],
        uneditableFieldTags: []
    }) //列表字段不可查看和不可编辑权限
    const [taskKey, setTaskKey] = useState('')
    const [errorText, setErrorText] = useState<string>('')
    const [seriesTree, setSeriesTree] = useState<ISeriesTree[]>()
    const [btnLoading, setBtnLoading] = useState(false)
    const [modalData, setModalData] = useSetState({
        visible: false,
        title: '审批确认',
        onCancel: () => setModalData({ visible: false }),
        description: '审批价格咨询',
        content: <>以下生产用编码以报废。</>,
        warningMsg: '请确认，是否继续？',
        tableContent: <></>,
        onConfirm: () => setModalData({ visible: false }),
    })

    const [SJBOpen, setSJBOpen] = useState(true)

    const [replyMethodOpen, setReplyMethodOpen] = useState(true)

    // 检测是否有权限查看
    const checkEditPermission = useMemo(() => {
        const data: Record<string, Record<string, { check: boolean; edit?: boolean; name?: string }>> = {
            deliveryReply: {
                //咨询答复vo，包含产品选型、交货周期和待报价
                productType: { check: true, edit: true }, //产品类型
                referenceModel: { check: true, edit: true }, //参考型号
                referenceModelMaterialCode: { check: true, edit: true }, //参考型号物料编码
                applicationModel: { check: true, edit: true }, //申请型号
                series: { check: true, edit: true }, //产品系列
                selectionReport: { check: true, edit: true }, //选型报告/参数表文件
                instruction: { check: true, edit: true }, // 说明
                deliveryCycle: { check: true, edit: true, name: 'deliveryCycle' }, // 交货周期日
                financialQuotation: { check: true, edit: true }, //财务报价
                // 商经部答复
                businessInstruction: { check: true, edit: true },   // 商经部说明
                needTechReply: { check: true, edit: true },  // 是否需要商技部说明
                businessFile: { check: true, edit: true },   // 商经部文件
                // 商经部最终答复销售公司添加字段
                replyContent: { check: true, edit: true },   // 商经部答复内容
                file: { check: true, edit: true },   // 附件
                // 答复方式
                technologyConsultReplyType: { check: true, edit: true }
            },
            technologyReplyPricingDTOS: {
                technologyReplyPricingDTOS: { check: true, edit: true }, //核价物料信息
            },
            technologyReplySjbVO: {
                technologyReplySjbVO: { check: true, edit: true }, // 商技部答复
            }
        }

        // 如果是查看，答复内容值为空则不显示
        if (openType === 'check') {
            technologyReply && Object.entries(technologyReply).forEach(item => {
                // item[0]为key，item[1]为值
                // console.log(item[0], item[1])
                Object.values(data).map(v => {
                    // 值为空不显示
                    if ((item[1] === void 0 || item[1] === null) && v[item[0]]) {
                        v[item[0]].check = false
                    }
                    if(item[0] === 'technologyConsultReplyType' && v?.[item?.[0]]){
                        v[item[0]].edit = false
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

    }, [permissionKey, taskKey, technologyReply, openType])

    // 答复信息数据梳理 查看
    const setReplyDataCheck = (technologyReply: ITechnologyReply) => {
        let endParams = technologyReply
        let referenceModelMaterialCode = endParams?.referenceModelMaterialCode?.split('/')
        if (endParams !== null) {
            // technologyReply.projectType = dict?.oppty_project_type?.[technologyReply.projectType]
            endParams.referenceModelMaterialCode =
                referenceModelMaterialCode?.length > 1
                    ? referenceModelMaterialCode[1]
                    : referenceModelMaterialCode?.[0]
        }
        return endParams
    }

    // 答复信息数据梳理 编辑
    const setReplyDataEdit = (technologyReply: ITechnologyReply, categoryName: string) => {
        let endParams = { productType: undefined, ...technologyReply }

        let referenceModelMaterialCode = endParams?.referenceModelMaterialCode?.split('/')
        if (endParams?.selectionReport) {
            endParams.selectionReport = JSON.parse(endParams.selectionReport)?.map((v: { fileUrl: string; fileName: string }) => ({
                src: v.fileUrl,
                name: v.fileName
            }))
            endParams.selectionReport?.length === 0 ? endParams.selectionReport = undefined : endParams.selectionReport
        }
        // console.log(endParams, 'endParamsendParams');

        endParams?.applicationModelCommodityId ? endParams.applicationModel = {
            commodityModel: endParams?.applicationModel,
            commodityId: endParams?.applicationModelCommodityId,
            label: endParams?.applicationModel
        } : endParams.applicationModel = endParams?.applicationModel ? {
            label: endParams?.applicationModel,
            value: endParams?.applicationModel
        } : undefined

        // console.log(endParams.applicationModel, 'modall');

        if (endParams?.productType) {
            // 参考型号为直接填写的时候，没有referenceModelCommodityId，参考型号referenceModel的label和产品系列series都要区别显示
            endParams.productType = (endParams.productType && endParams.productType !== 0) ? String(endParams.productType) : undefined
            // editTechnologyReply.series = editTechnologyReply?.referenceModelCommodityId ? editTechnologyReply.series : searchTreeById({ id: 1, children: res.data }, data?.technologyItem?.categoryId)?.name
            endParams.series = endParams?.referenceModelCommodityId ? endParams.series : categoryName
            endParams.referenceModel = {
                series: endParams?.series,
                category: endParams?.categoryId,
                commodityModel: endParams?.referenceModel,
                commodityId: endParams?.referenceModelCommodityId,
                commodityCode: referenceModelMaterialCode?.[0],
                productionCode: referenceModelMaterialCode?.[1],
                label: endParams?.referenceModelCommodityId ? `${endParams?.series ? endParams?.series + '/' : ''}${endParams?.referenceModel ? endParams?.referenceModel + '/' : ''
                    }${endParams?.referenceModelMaterialCode}` : endParams?.referenceModel
            }
            endParams.referenceModelMaterialCode =
                referenceModelMaterialCode?.length > 1
                    ? referenceModelMaterialCode[1]
                    : referenceModelMaterialCode?.[0]
        } else {
            endParams.productType = undefined
        }
        return endParams
    }

    useEffect(() => {
        if (state?.id) {
            toggle?.()
            onAsyncInit?.()
                .then(res => {
                    // console.log( 'resssssssssss',res);
                    if (res?.taskKey) {
                        setTaskKey(res?.taskKey)
                    }
                    const taskName = res?.taskName
                    // getOrderApproveDetail(state?.id)
                    const checkMethod = async (id: number | string) => {
                        const endData = openType === 'approve' ? await viewTechnologicalConsult(id) : props.source == 'price' ? await getReferDetailTech(id) : await checkTechnologicalConsult(id)
                        return endData
                    }
                    checkMethod(state?.id).then(async ({ data }) => {
                        isReplyForm?.current?.setValueByPath('needTechReply', 1)
                        pricingingform?.setFieldsValue({
                            materialDetailList: [
                                {
                                    type: '3',
                                }
                            ]
                        })
                        pricingingSJBform?.setFieldsValue({
                            materialDetailList: [
                                {
                                    type: '3',
                                }
                            ]
                        })
                        let consultTechnology = data?.consultTechnology
                        setConsultTechnology(consultTechnology)
                        const res = await getCommodityCategoryTree()
                        setSeriesTree(res?.data)
                        setTechnologyItem(data?.technologyItem)
                        // 商经部信息
                        let technologyReply = data?.technologyReply
                        let editTechnologyReply = technologyReply
                        // console.log(setReplyDataCheck(technologyReply), '544545');

                        setTechnologyReply(setReplyDataCheck(technologyReply))
                        // 商经部技术人员核对，取商技部信息
                        setTechnologyReplyPricingDTOS({
                            pricingReplies: data?.technologyReplyPricingDTOS
                            // pricingReplies: cloneDeep(taskName === "商经部技术人员核对" ? data?.technologyReplyPricingSjbVOList : data?.technologyReplyPricingDTOS)
                        })
                        if (data?.technologyReplyPricingDTOS) {
                            pricingingform?.setFieldsValue({
                                materialDetailList: data?.technologyReplyPricingDTOS?.map((item: { type: number | string }) => {
                                    return {
                                        ...item,
                                        type: String(item.type)
                                    }
                                })
                            })
                        }
                        consultForm?.current?.setValues(setReplyDataEdit(editTechnologyReply, data?.technologyItem?.categoryName))
                        
                        // 商经部最终答复销售公司添加字段
                        addConsultForm?.current?.setValues({
                            file: editTechnologyReply?.file ? JSON.parse(technologyReply?.file)?.map((v: { fileUrl: string; fileName: string }) => ({
                                src: v.fileUrl,
                                name: v.fileName
                            })) : undefined,
                            replyContent: editTechnologyReply?.replyContent
                        })
                        // 商经部说明
                        if (technologyReply?.needTechReply === 0 || technologyReply?.needTechReply === 1) {
                            isReplyForm?.current?.setValueByPath('needTechReply', technologyReply?.needTechReply)
                            // 设置商技部信息模块是否显示
                            setSJBOpen(technologyReply?.needTechReply === 1 ? true : false)
                        }
                        if (technologyReply?.needTechReply === 1) {
                            techReplyForm?.current?.setValues({
                                businessInstruction: technologyReply?.businessInstruction,
                                businessFile: technologyReply?.businessFile ? JSON.parse(technologyReply?.businessFile)?.map((v: { fileUrl: string; fileName: string }) => ({
                                    src: v.fileUrl,
                                    name: v.fileName
                                })) : undefined
                            })
                        }
                        // 商技部信息
                        let technologyReplySjbVO = data?.technologyReplySjbVO
                        let editTechnologyReplySjbVO = cloneDeep(technologyReplySjbVO)
                        setTechnologyReplySjbVO(setReplyDataCheck(technologyReplySjbVO))
                        commerceConsultForm?.current?.setValues(setReplyDataEdit(editTechnologyReplySjbVO, data?.technologyItem?.categoryName))
                        // 答复类型
                        commerceReplyMethod?.current?.setValueByPath('technologyConsultReplyTypeSjb', editTechnologyReplySjbVO?.technologyConsultReplyType ? editTechnologyReplySjbVO?.technologyConsultReplyType : 1)
                        // 更新条件变量到审批模板中
                        onVariablesMapChange && onVariablesMapChange?.({
                            technologyConsultReplyType: editTechnologyReplySjbVO?.technologyConsultReplyType ? editTechnologyReplySjbVO?.technologyConsultReplyType : 1
                        })                        
                        if(editTechnologyReplySjbVO?.technologyConsultReplyType && [2, 3].includes(editTechnologyReplySjbVO?.technologyConsultReplyType) ){
                            setReplyMethodOpen(false)
                        }
                        commerceAddConsultForm?.current?.setValues({
                            file: editTechnologyReplySjbVO?.file ? JSON.parse(technologyReply?.file)?.map((v: { fileUrl: string; fileName: string }) => ({
                                src: v.fileUrl,
                                name: v.fileName
                            })) : undefined,
                            replyContent: editTechnologyReplySjbVO?.replyContent
                        })
                        setTechnologyReplyPricingSJBDTOS({
                            pricingReplies: data?.technologyReplyPricingSjbVOList
                        })
                        if (data?.technologyReplyPricingSjbVOList) {
                            pricingingSJBform?.setFieldsValue({
                                materialDetailList: data?.technologyReplyPricingSjbVOList?.map((item: { type: number | string }) => {
                                    return {
                                        ...item,
                                        type: String(item.type)
                                    }
                                })
                            })
                        }

                        if (data?.consultTechnology?.opptyProjectId) {
                            // setProjectDetail
                            getOpptyProjectInfoDetail({ id: data?.consultTechnology?.opptyProjectId }).then(({ data }) => {
                                setProjectDetail({
                                    ...data,
                                    id: consultTechnology?.opptyProjectId,
                                    engineeringDescription: consultTechnology?.engineeringDescription
                                })
                            })
                        }
                        setSeriesName(data?.technologyItem?.categoryName ? data?.technologyItem?.categoryName : searchTreeById({ id: 1, children: res.data }, data?.technologyItem?.categoryId)?.name)
                        // 答复类型
                        replyMethod?.current?.setValueByPath('technologyConsultReplyType', editTechnologyReply?.technologyConsultReplyType ? [editTechnologyReply?.technologyConsultReplyType] : undefined)
                        // 是否需商技部回复 选否的时候，才用商经部的无选型方案，否则以前面的商技部的setReplyMethodOpen为主  251029
                        if(editTechnologyReply?.technologyConsultReplyType && [2, 3].includes(editTechnologyReply?.technologyConsultReplyType) && editTechnologyReply?.needTechReply !== 1){
                            setReplyMethodOpen(false)
                        }                        
                    })
                    if (state?.processInstanceId) {
                        queryTaskFormFieldPermission({
                            processInstanceId: state?.processInstanceId,
                            taskKey: res?.taskKey
                        }).then(({ data }) => {
                            // 新加字段
                            const newWord = ['businessInstruction', 'needTechReply', 'businessFile', 'technologyReplySjbVO', 'technologyConsultReplyType']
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
    }, [state?.id])


    // 答复内容数据处理
    const setReplyData = (consultRes: any) => {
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
            consultOrderDeliveryId: state?.id,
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
            replyContent: consultRes?.replyContent
        }
        console.log(endParams);
        
        return endParams
    }

    const onSubmitData = useMemoizedFn(async () => {
        onParamsHandler?.().then(async params => {
            const approveMethod = (endParams: IProductTechnologyParams) => {
                setBtnLoading(true)
                technologyApprovalCompleteTask(endParams).then(({ data }) => {
                    setBtnLoading(false)
                    message.success('审批成功')
                    props?.setProjectOpen({ open: false })
                    props?.onReset()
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
                        consultType: 1
                    } },
                    id: props?.detail?.id,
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
                        consultType: 1
                    } },
                    id: props?.detail?.id,
                    // 商技部有编辑权限的时候，商经部数据不传
                    technologyReplyDTO: checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit ? undefined : {
                        ...setReplyData({...consultRes, 
                            // 答复方式要提交的字段
                        ...remarkValue}),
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
                    }) ? {
                        ...setReplyData({...SJBConsultRes,
                        // 答复方式
                        technologyConsultReplyType: technologyConsultReplyTypeSjb,
                        // 答复方式要提交的字段
                        ...remarkSjbValue
                    }),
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
            // setBtnLoading(true)

            // technologyApprovalCompleteTask(endParams).then(({ data }) => {
            //     setBtnLoading(false)
            //     message.success('审批成功')
            //     props?.setProjectOpen({ open: false })
            //     props?.onReset()
            // }).catch((e) => {
            //     console.log(e);
            //     setBtnLoading(false)
            // })
        })
    })
    useEffect(() => {
        if (onUpdateConfig) {
            if (openType === 'check') {
                onUpdateConfig({
                    footer: <></>,
                    okButtonProps: void 0,
                    cancelButtonProps: void 0
                })
            } else {
                onUpdateConfig({
                    footer: (
                        <Space className={modules['flex-end']}>
                            <Button type="primary" ghost onClick={() => props?.setProjectOpen({ open: false })}>
                                取消
                            </Button>
                            <Button loading={btnLoading} type="primary" onClick={onSubmitData}>
                                提交
                            </Button>
                        </Space>
                    ),
                    okButtonProps: void 0,
                    cancelButtonProps: void 0
                })
            }
        }
    }, [onUpdateConfig, btnLoading])

    return (
        <div className={modules['right']}>
            <div style={{ marginLeft: '12px', paddingBottom: '16px', marginBottom: '16px', borderBottom: '1px solid #ecebf0' }}>
                <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px' }}>咨询单号：{consultTechnology?.code}</div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ color: '#666666' }}>
                        <div style={{ marginBottom: '16px' }}>申请人</div>
                        <div>{consultTechnology?.applicant}</div>
                    </div>
                    <div style={{ borderLeft: '1px solid #ecebf0', width: '1px', height: '40px', margin: '0 24px' }}></div>
                    <div style={{ color: '#666666' }}>
                        <div style={{ marginBottom: '16px' }}>申请人联系电话</div>
                        <div>{consultTechnology?.applicationPersonPhone ?? '--'}</div>
                    </div>
                    <div style={{ borderLeft: '1px solid #ecebf0', width: '1px', height: '40px', margin: '0 24px' }}></div>
                    <div style={{ color: '#666666' }}>
                        <div style={{ marginBottom: '16px' }}>申请时间</div>
                        <div>{dayjs(consultTechnology?.applicationTime).format('YYYY-MM-DD HH:mm:ss')}</div>
                    </div>
                </div>
            </div>
            <TitleBar label={'项目信息'}></TitleBar>
            <Descriptions column={3} colon={false}>
                {projectDetail && projectInfo(projectDetail)}
            </Descriptions>
            <div style={{ marginBottom: '45px' }}></div>
            <div >
                <TitleBar label={'咨询信息'} ></TitleBar>
                <div className={modules['card']}>
                    <TitleBar label={'产品信息'}></TitleBar>
                    <Descriptions column={3}>
                        {DescripItem('产品系列', <>{seriesName ? seriesName : '/'}</>)}
                        {DescripItem('产品机型', <>{technologyItem?.model ? technologyItem?.model : '/'}</>)}
                    </Descriptions>
                    <TitleBar label={'咨询内容'} style={{ marginTop: '48px' }}></TitleBar>
                    <Descriptions column={3}>
                        {DescripItem('选型需求', <>{technologyItem?.selectionRequirement}</>)}
                    </Descriptions>
                    <Descriptions column={3}>
                        {DescripItem('附件', <div>{technologyItem?.file ? getShowByValue(technologyItem?.file) : '--'}</div>)}
                    </Descriptions>
                    <Descriptions column={3}>
                        {
                            technologyItem?.consultPricingInfo === true && DescripItem('同时咨询', <>核价信息</>)
                        }
                    </Descriptions>
                </div>
                {/* 有答复信息的时候可以显示，审批的时候要显示 */}
                {
                    (technologyReply || technologyReplySjbVO || openType === 'approve') && <>
                        <TitleBar label={'答复信息'} ></TitleBar>
                        <div className={modules['card']}>
                            {/* 商经部答复内容 */}
                            <ApplyDom
                                openType={openType}
                                technologyReply={technologyReply}
                                checkEditPermission={checkEditPermission}
                                technologyItem={technologyItem}
                                technologyReplyPricingDTOS={technologyReplyPricingDTOS}
                                seriesTree={seriesTree}
                                pricingingform={pricingingform}
                                consultForm={consultForm}
                                isReplyForm={isReplyForm}
                                techReplyForm={techReplyForm}
                                addConsultForm={addConsultForm}
                                setSJBOpen={setSJBOpen}
                                replyType={1}
                                // 商技部已录入答复内容, 不可以切换选项
                                needTechReplyCanChange={!technologyReplySjbVO}
                                // 需要商技部答复，且有商技部编辑权限的时候不能编辑（）
                                isAllDisabled={technologyReply?.needTechReply === 1 && checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit}
                                // 型号接口
                                commodityPageForConsultOrderV2={commodityPageForConsultOrderV2}
                                commodityPageForConsultOrderV3={commodityPageForConsultOrderV3}
                                onVariablesMapChange={onVariablesMapChange}
                            ></ApplyDom>
                            {/* 商技部答复内容 需要商技部答复，且允许查看时显示 */}
                            {
                                (openType !== 'check' || (openType === 'check' && (technologyReplySjbVO?.productType || technologyReplySjbVO?.replyContent)))  && SJBOpen && checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.check && <ApplyDom
                                    openType={openType}
                                    technologyReply={technologyReplySjbVO}
                                    checkEditPermission={checkEditPermission}
                                    technologyItem={technologyItem}
                                    technologyReplyPricingDTOS={technologyReplyPricingSJBDTOS}
                                    seriesTree={seriesTree}
                                    pricingingform={pricingingSJBform}
                                    consultForm={commerceConsultForm}
                                    isReplyForm={commerceIsReplyForm}
                                    addConsultForm={commerceAddConsultForm}
                                    techReplyForm={commerceReplyForm}
                                    replyType={2}
                                    isAllDisabled={!checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit}
                                    // 型号接口
                                    commodityPageForConsultOrderV2={commodityPageForConsultOrderV2}
                                    commodityPageForConsultOrderV3={commodityPageForConsultOrderV3}
                                    // 答复方式
                                    replyMethod={commerceReplyMethod}
                                    // 答复方式控制显示
                                    replyMethodOpen={replyMethodOpen}
                                    setReplyMethodOpen={setReplyMethodOpen}
                                    onVariablesMapChange={onVariablesMapChange}
                                ></ApplyDom>
                            }
                            {/* 商经部最终答复销售公司 */}
                            {/* 不为查看的时候要存在 为查看的时候没有信息不存在 */}
                            {
                                openType !== 'check' || (openType === 'check' && (technologyReply?.productType || technologyReply?.replyContent)) ? <ApplyDom
                                    openType={openType}
                                    technologyReply={technologyReply}
                                    checkEditPermission={checkEditPermission}
                                    technologyItem={technologyItem}
                                    technologyReplyPricingDTOS={technologyReplyPricingDTOS}
                                    seriesTree={seriesTree}
                                    pricingingform={pricingingform}
                                    consultForm={consultForm}
                                    addConsultForm={addConsultForm}
                                    isReplyForm={isReplyForm}
                                    techReplyForm={techReplyForm}
                                    SJBOpen={SJBOpen}
                                    setSJBOpen={setSJBOpen}
                                    replyType={3}
                                    // 商技部已录入答复内容, 不可以切换选项
                                    needTechReplyCanChange={!technologyReplySjbVO}
                                    // 有是否需要商技部编辑权限的时候，且选是的时候不可编辑 或者 有商技部编辑权限
                                    isAllDisabled={(checkEditPermission?.deliveryReply?.needTechReply?.edit && SJBOpen) || checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit}
                                    // 型号接口
                                    commodityPageForConsultOrderV2={commodityPageForConsultOrderV2}
                                    commodityPageForConsultOrderV3={commodityPageForConsultOrderV3}
                                    // 答复方式
                                    replyMethod={replyMethod}
                                    // 答复方式控制显示
                                    replyMethodOpen={replyMethodOpen}
                                    setReplyMethodOpen={setReplyMethodOpen}
                                ></ApplyDom> : <></>
                            }

                            <ConfirmModal {...modalData} type="table"></ConfirmModal>
                            {/* <ApplyDom 
                        openType={openType} 
                        technologyReply={technologyReply} 
                        checkEditPermission={checkEditPermission} 
                        technologyItem={technologyItem}
                        technologyReplyPricingDTOS={technologyReplyPricingDTOS}
                        seriesTree={seriesTree}
                        pricingingform={pricingingform} 
                        consultForm={commerceConsultForm}   
                        isReplyForm={commerceIsReplyForm}
                        techReplyForm={commerceReplyForm}
                        replyType={2}                     
                    ></ApplyDom> */}
                        </div>
                    </>
                }

            </div>
        </div>
    )
}

