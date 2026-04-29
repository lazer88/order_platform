import { SetState, useMemoizedFn, useSetState } from "@shared/deps/ahooks"
import { Button, Descriptions, Form, message, Space, FormInstance as FormRenderInstance } from "@shared/deps/antd"
import { useContext, useEffect, useMemo, useRef, useState } from "@shared/deps/react"
import { ACP } from "@shared/src/views/consult-technology/product-selection/components/approval/interface"
import { changeFileValue, IOpptyPermissionKeyRes, projectInfo } from "@shared/src/views/consult-technology/product-selection/config"
import { PContextProps } from "@shared/src/views/consult-technology/product-selection/interface"
import { IResponseData } from "@shared/src/views/login/interface"
import modules from './index.module.scss'
import { checkTechnologicalConsult, getCommodityCategoryTree, getOpptyProjectInfoDetail, viewTechnologicalConsult } from "@/api/consult/technical"
import { ICapions, ICommercialParams, ICommercialValue, IReplyDTO, MaterialItemVOList, ReplyVOList } from './interface'
import ApplyDetailInfo from "../apply-detail-info"
import TitleBar from "@/components/title-bar"
import ApplyDom from './apply-dom'
import ConsultInfo from "../consult-info"
import FormRender, { FormInstance } from '@/components/form-render'
import { consultCommercialToolApproval, consultCommercialToolAssignCheck, consultCommercialToolAssignCheckFromPrice, consultCommercialToolAssignView } from "@/api/consult/commercial-tool"
import DictHandler, { STRUCTURE } from "@/utils/dict.handler"
import { setEndFile } from "@shared/src/views/consult-technology/product-selection/submit-config"
import { findPathByName, findPathByValue } from './config'

interface IProps {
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
    consultTechnologyReplyPricingPageByItemId?: (data: any) => Promise<IResponseData<any>>
}

const keys = `consult_commodity_unit,consult_reply_module_type`
const dict = await DictHandler(keys, {
    structure: STRUCTURE.OBJECT_MAP
})

export default function Index(props: IProps) {
    const { onUpdateConfig, openType, state, AContext, queryTaskFormFieldPermission, setProjectOpen, detail, onReset, consultTechnologyReplyPricingPageByItemId } = props
    const { toggle, onAsyncInit, onParamsHandler, onCancel, onSetApprovalState, onVariablesMapChange } = useContext(AContext)
    const [taskKey, setTaskKey] = useState('')
    const [btnLoading, setBtnLoading] = useState(false)
    const [technologyReply, setTechnologyReply] = useState<any>()
    const [permissionKey, setPermissionKey] = useState<IOpptyPermissionKeyRes>({
        invisibleFieldTags: [],
        uneditableFieldTags: []
    }) //列表字段不可查看和不可编辑权限

    const [captions, setCaptions] = useState<ICapions[]>([])

    const [nowTaskName, setNowTaskName] = useState<string | undefined>('')

    const [replyDTOId, setReplyDTOId] = useState<string | number | undefined>()

    // 商技服答复信息
    const [pricingingform] = Form.useForm()
    const commerceEconomics = {
        replyForm: useRef<FormInstance>(null),
    }
    const { replyForm } = commerceEconomics

    // 采购部答复
    const [pricingingSGBform] = Form.useForm()
    const CGBCommerceEconomics = {
        CGBReplyForm: useRef<FormInstance>(null),
    }
    const { CGBReplyForm } = CGBCommerceEconomics

    // 商经部业务科室答复
    const SJBYWCommerceEconomics = {
        SJBYWReplyForm: useRef<FormInstance>(null),
    }
    const { SJBYWReplyForm } = SJBYWCommerceEconomics

    // 商经部计划科答复
    const [pricingingSJBform] = Form.useForm()
    const SJBJHCommerceEconomics = {
        SJBJHReplyForm: useRef<FormInstance>(null),
    }
    const { SJBJHReplyForm } = SJBJHCommerceEconomics

    // 商经部招投标支持科答复
    const [pricingingSJSform] = Form.useForm()
    const SJJSCommerceEconomics = {
        SJJSReplyForm: useRef<FormInstance>(null),
    }
    const { SJJSReplyForm } = SJJSCommerceEconomics

    // 商经部招投标支持科审核
    const [pricingingSJSApprovalform] = Form.useForm()
    const SJJSApprovalCommerceEconomics = {
        SJJSApprovalReplyForm: useRef<FormInstance>(null),
    }
    const { SJJSApprovalReplyForm } = SJJSApprovalCommerceEconomics

    // 是否有商经部业务科室节点的答复信息
    const [hasSJBYWReply, setHasSJBYWReply] = useState<boolean>(false)

    // 各节点form汇总
    const totalReplyForm: Record<string, { replyForm: React.RefObject<FormInstance>, pricingingform?: FormRenderInstance<any> }> = {
        // 商技服
        '1': {
            replyForm: replyForm,
            pricingingform: pricingingform
        },
        // 采购部
        '2': {
            replyForm: CGBReplyForm,
            pricingingform: pricingingSGBform
        },
        // 商经部业务科室答复
        '3': {
            replyForm: SJBYWReplyForm
        },
        // 商经部计划科答复
        '4': {
            replyForm: SJBJHReplyForm,
            pricingingform: pricingingSJBform
        },
        // 商经部招投标支持科答复
        '5': {
            replyForm: SJJSReplyForm,
            pricingingform: pricingingSJSform
        },
        // 商经部招投标支持科审核
        '6': {
            replyForm: SJJSApprovalReplyForm,
            pricingingform: pricingingSJSApprovalform
        }
    }

    // 检测是否有权限查看
    const checkEditPermission = useMemo(() => {
        const defaultPermissionData: Record<string, Record<string, { check: boolean; edit?: boolean; name?: string }>> = {
            deliveryReply: {
                //咨询答复vo，包含产品选型、交货周期和待报价
                replyContent: { check: true, edit: true }, // 答复信息
                file: { check: true, edit: true }, // 附件
                materialItemList: { check: true, edit: true }, // 物料编码
            },
        }
        const data: Record<string, Record<string, { check: boolean; edit?: boolean; name?: string }>> = defaultPermissionData

        // 如果是查看，答复内容值为空则不显示
        if (openType === 'check') {
            technologyReply && Object.entries(technologyReply).forEach(item => {
                // item[0]为key，item[1]为值
                Object.values(data).map(v => {
                    // 值为空不显示
                    if ((item[1] === void 0 || item[1] === null) && v[item[0]]) {
                        v[item[0]].check = false
                    }
                    if (item[0] === 'technologyConsultReplyType' && v?.[item?.[0]]) {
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

    // 数据赋值
    const publicSetState = (
        captions: ICapions[] = [],
        replyForm: React.RefObject<FormInstance>,
        pricingingform?: FormRenderInstance<any>,
        replyValue?: ReplyVOList,
        SJBReplyValue?: ReplyVOList,
        taskName?: string,
        consultType?: number,
        CGBReply?: ReplyVOList
    ) => {

        setReplyDTOId(replyValue?.id)
        replyForm?.current?.setValues({
            file: changeFileValue(replyValue?.file),
            replyContent: replyValue?.replyContent
        })
        
        let materialItemVOList:  MaterialItemVOList[] | undefined = []
        if(consultType === 10){
            // 备品备件 当前 商经部招投标支持科审核 节点没有物料内容，则取采购部的覆盖显示   (审批情况下才赋值，查看不要，不然会导致查看显示有歧义)
            materialItemVOList  = (replyValue?.materialItemVOList && replyValue?.materialItemVOList?.length > 0) ? replyValue?.materialItemVOList : (openType === 'approve' ? CGBReply?.materialItemVOList : replyValue?.materialItemVOList)
        }else{
            // 商用工具 工程辅材 当前节点没有物料内容，则取商技部部的覆盖显示   (审批情况下才赋值，查看不要，不然会导致查看显示有歧义)
            materialItemVOList = (replyValue?.materialItemVOList && replyValue?.materialItemVOList?.length > 0) ? replyValue?.materialItemVOList : (openType === 'approve' ? SJBReplyValue?.materialItemVOList : replyValue?.materialItemVOList)
        }

        // 到当前节点，如果没有采购数据，且为nowTaskName，则需要新增一条数据
        const shouldSetNewDataTaskName = ['商技服答复', '商经部招投标支持科答复', '采购部答复', '商经部招投标支持科审核']

        // 审批页面才默认添加一条数据
        if ((taskName && shouldSetNewDataTaskName?.includes(taskName)) && !materialItemVOList && openType === 'approve') {
            const categoryNameMap: Record<number, string> = {
                8: '工程辅材',
                9: '专用工具',
                10: '备品备件'
            }
            // 物料信息
            pricingingform?.setFieldsValue({
                materialDetailList: [
                    {
                        key: 'default',
                        categoryId: findPathByName(captions, categoryNameMap[consultType as number] || '专用工具')
                    }
                ]
            })
        } else {
            pricingingform?.setFieldsValue({
                materialDetailList: materialItemVOList?.map((item) => {
                    return {
                        ...item,
                        categoryId: findPathByValue(captions, item.categoryId),
                        // 新节点，没有ReplyDTOId，里面的也不传id
                        id: replyValue?.id ? item?.id : undefined,
                        noCode: item.noCode === 1 ? [1] : undefined,
                    }
                })
            })
        }
    }

    // 商经部订单管理科答复
    const taskNameSetState = (
        taskName?: string,
        SJFReply?: ReplyVOList,
        CGBReply?: ReplyVOList,
        SJBBusinessReply?: ReplyVOList,
        SJBPlanReply?: ReplyVOList,
        SJJSReply?: ReplyVOList,
        SJJSApprovalReply?: ReplyVOList,
        captions: ICapions[] = [],
        consultType?: number
    ) => {
        // 赋值商技服内容用于查看
        SJFReply && publicSetState(
            captions,
            replyForm,
            pricingingform,
            SJFReply,
            taskName === '商技服答复' ? SJFReply : undefined,
            taskName === '商技服答复' ? taskName : undefined,
            consultType)
        // 赋值采购部内容 
        CGBReply && publicSetState(
            captions, 
            CGBReplyForm, 
            pricingingSGBform, 
            CGBReply, 
            taskName === '采购部答复' ? SJFReply : undefined, 
            taskName === '采购部答复' ? taskName : undefined, 
            consultType,
            taskName === '采购部答复' ? SJJSReply : undefined,   // 备品备件 当前节点是采购部答复，上一个节点商经部招投标支持科答复可能有值，直接赋值
        )
        // 赋值商经部业务科室答复
        SJBBusinessReply && publicSetState(
            captions, 
            SJBYWReplyForm, 
            undefined, 
            SJBBusinessReply, 
            taskName === '商经部业务科室答复' ? SJFReply : undefined, 
            undefined,
            consultType)
        // // 赋值商经部订单管理科答复
        SJBPlanReply && publicSetState(
            captions, 
            SJBJHReplyForm, 
            pricingingSJBform, 
            SJBPlanReply, 
            taskName === '商经部订单管理科答复' ? SJFReply : undefined, 
            undefined,
            consultType)    
        // // 赋值商经部招投标支持科答复
        SJJSReply && publicSetState(
            captions, 
            SJJSReplyForm, 
            pricingingSJSform, 
            SJJSReply, 
            taskName === '商经部招投标支持科答复' ? SJFReply : undefined, 
            taskName === '商经部招投标支持科答复' ? taskName : undefined, 
            consultType)
        // // 赋值商经部招投标支持科审批
        SJJSApprovalReply && publicSetState(
            captions, 
            SJJSApprovalReplyForm, 
            pricingingSJSApprovalform, 
            SJJSApprovalReply, 
            taskName === '商经部招投标支持科审核' ? SJFReply : undefined, 
            taskName === '商经部招投标支持科审核' ? taskName : undefined,
            consultType,
            taskName === '商经部招投标支持科审核' ? CGBReply : undefined, // 备品备件 当前节点是商经部招投标支持科审批，上一个节点采购部答复可能有值，直接赋值
        )

    }

    // 工具函数：根据权限过滤参数
    const filterParamsByPermission = (
        replyDTO: IReplyDTO,
        checkEditPermission: Record<string, Record<string, { check: boolean; edit?: boolean; name?: string }>>
    ) => {
        const result = { ...replyDTO }

        // 过滤商经部答复节点权限
        Object.keys(checkEditPermission.deliveryReply || {}).forEach(key => {
            if (checkEditPermission.deliveryReply[key].edit === false) {
                if (result) {
                    delete result[key as keyof IReplyDTO]
                }
            }
        })
        return result
    }

    const onSubmitData = useMemoizedFn(() => {
        // 商技服
        // 当前节点模块值
        const replyModule = dict?.map?.consult_reply_module_type?.filter(item => item.label === nowTaskName)?.[0]?.value

        onParamsHandler?.().then(async params => {

            const approveMethod = (endParams: any) => {
                setBtnLoading(true)
                consultCommercialToolApproval(endParams).then(({ data }) => {
                    setBtnLoading(false)
                    message.success('审批成功')
                    setProjectOpen({ open: false })
                    onReset()
                }).catch((e) => {
                    console.log(e);
                    setBtnLoading(false)
                })
            }

            let endParams: ICommercialParams = {}
            // 驳回不校验 指派不校验
            const isNotRule = params?.actionType === 2 || params?.actionType === 4
            const [conSultRes, materialItemListInfo] = await Promise.all([
                isNotRule
                    ? replyModule && totalReplyForm?.[replyModule]?.replyForm?.current?.getValues()
                    : replyModule && totalReplyForm?.[replyModule]?.replyForm?.current?.validateFields(),
                isNotRule
                    ? replyModule && totalReplyForm?.[replyModule]?.pricingingform?.getFieldsValue()
                    : replyModule && totalReplyForm?.[replyModule]?.pricingingform?.validateFields()
            ])
            if (isNotRule) {
                endParams = {
                    actTaskHandleDTO: { ...params },
                    id: detail?.id,
                    // replyModule: 
                }
            } else {
                const result = filterParamsByPermission({
                    materialItemList: materialItemListInfo?.materialDetailList?.map((item: any) => {
                        return {
                            ...item,
                            key: undefined,
                            // id: detail?.id,
                            categoryId: item.categoryId[item.categoryId.length - 1],
                            consultCommercialToolId: commericalValue?.commercialToolVO?.id,
                            consultCommercialToolItemId: commericalValue?.itemInfoVO?.id,
                            noCode: item.noCode?.includes(1) ? 1 : 0,
                            unit: dict?.consult_commodity_unit?.[Number(item.unit)] || item.unit,
                        }
                    }),
                    replyContent: conSultRes?.replyContent,
                    file: setEndFile(conSultRes?.file),
                }, checkEditPermission)
                endParams = {
                    actTaskHandleDTO: { ...params },
                    id: detail?.id,
                    // 有模块需要传信息才传
                    replyDTO: replyModule ? {
                        ...result,
                        id: replyDTOId,
                        replyModule: replyModule,
                        consultCommercialToolId: commericalValue?.commercialToolVO?.id,
                        consultCommercialToolItemId: commericalValue?.itemInfoVO?.id,

                    } : undefined
                }

            }

            approveMethod(endParams)
        })
    })

    const [commericalValue, setCommericalValue] = useSetState<ICommercialValue>({})

    useEffect(() => {
        if (state?.id) {
            toggle?.()
            onAsyncInit?.()
                .then(res => {
                    if (res?.taskKey) {
                        setTaskKey(res?.taskKey)
                    }
                    const taskName = res?.taskName
                    setNowTaskName(taskName)
                    const checkMethod = async (id: number | string) => {
                        const endData = openType === 'approve' ? await consultCommercialToolAssignView(id) : props.source == 'price'? await consultCommercialToolAssignCheckFromPrice(id): await consultCommercialToolAssignCheck(id)
                        return endData
                    }
                    checkMethod(state?.id).then(async ({ data }) => {
                        const captionsValue = await getCommodityCategoryTree()
                        setCaptions(captionsValue?.data)
                        setCommericalValue({
                            itemInfoVO: data?.itemInfoVO,
                            commercialToolVO: {
                                ...data?.commercialToolVO,
                                applicant: data?.applicationPerson,
                                applicationPersonPhone: data?.applicationPersonPhone
                            },
                            replyVOList: data?.replyVOList
                        })



                        if (data?.commercialToolVO?.opptyProjectId) {
                            getOpptyProjectInfoDetail({ id: data?.commercialToolVO?.opptyProjectId }).then(({ data: projectData }) => {
                                setCommericalValue({
                                    projectDetail: {
                                        ...projectData,
                                        id: data?.commercialToolVO?.opptyProjectId,
                                        engineeringDescription: data?.commercialToolVO?.engineeringDescription
                                    }
                                })
                            })
                        }

                        // 初始化四个对象为null
                        let SJFReply: ReplyVOList = {};
                        let CGBReply: ReplyVOList = {};
                        let SJBBusinessReply: ReplyVOList = {};
                        let SJBPlanReply: ReplyVOList = {};
                        let SJJSReply: ReplyVOList = {};
                        let SJJSApprovalReply: ReplyVOList = {};

                        // 遍历数组，根据replyModule值分配到对应对象
                        data?.replyVOList?.forEach((item: ReplyVOList) => {
                            switch (item.replyModule) {
                                case 1:
                                    SJFReply = item;
                                    break;
                                case 2:
                                    CGBReply = item;
                                    break;
                                case 3:
                                    SJBBusinessReply = item;
                                    setHasSJBYWReply(true)
                                    break;
                                case 4:
                                    SJBPlanReply = item;
                                    break;
                                case 5:
                                    SJJSReply = item;
                                    break;
                                case 6:
                                    SJJSApprovalReply = item;
                                    break;
                                default:
                                    console.warn(`未知的replyModule值: ${item.replyModule}`);
                            }
                        });
                        taskNameSetState(taskName, SJFReply, CGBReply, SJBBusinessReply, SJBPlanReply, SJJSReply, SJJSApprovalReply, captionsValue?.data, data?.commercialToolVO?.consultType)
                    })
                    if (state?.processInstanceId) {
                        queryTaskFormFieldPermission({
                            processInstanceId: state?.processInstanceId,
                            taskKey: res?.taskKey
                        }).then(({ data }) => {
                            // 新加字段
                            const newWord = ['businessInstruction', 'needTechReply', 'businessFile', 'technologyReplySjbVO', 'technologyConsultReplyType', 'businessInternalInstruction', 'businessInternalFile', 'internalReplyContent', 'internalFile']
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
                        <Space className={modules['flex-end']} size={'middle'}>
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

    return <>
        <div className={modules['right']}>
            <ApplyDetailInfo
                itemCode={commericalValue?.itemInfoVO?.code}
                code={commericalValue?.commercialToolVO?.code}
                applicant={commericalValue?.commercialToolVO?.applicant}
                applicationPersonPhone={commericalValue?.commercialToolVO?.applicationPersonPhone}
                applicationTime={commericalValue?.commercialToolVO?.applicationTime}
            />
            <TitleBar label={'项目信息'}></TitleBar>
            <div>
                <Descriptions column={3} colon={false}>
                    {commericalValue?.projectDetail && projectInfo(commericalValue?.projectDetail)}
                </Descriptions>
            </div>
            <ConsultInfo
                seriesName={commericalValue?.itemInfoVO?.categoryName}
                selectionRequirement={commericalValue?.itemInfoVO?.technologyRequirement}
                isFactory={commericalValue?.itemInfoVO?.isSpecifiedManufacturer}
                factoryName={commericalValue?.itemInfoVO?.specifiedManufacturer}
                file={commericalValue?.itemInfoVO?.file}
                consultType={commericalValue?.commercialToolVO?.consultType}
                referConsultTechnologyId={commericalValue?.itemInfoVO?.referConsultTechnologyId}
                equipmentModel={commericalValue?.itemInfoVO?.equipmentModel}
                equipmentModelMaterialCode={commericalValue?.itemInfoVO?.equipmentModelMaterialCode}
                consultMaterialList={commericalValue?.itemInfoVO?.consultMaterialList}
                consultTechnologyReplyPricingPageByItemId={consultTechnologyReplyPricingPageByItemId}
            />
            {
                (() => {
                    // 获取咨询类型
                    const consultType = commericalValue?.commercialToolVO?.consultType;
                    // 初始化答复模块列表（从字典获取所有模块类型）
                    let filteredItems = dict?.map?.consult_reply_module_type || [];

                    /**
                     * 根据业务状态获取实际需要显示的答复模块列表
                     * @param defaultList - 默认模块列表
                     * @returns 过滤后的模块列表
                     * @description 当处于查看模式(openType='check')且状态为已完成('90')时，
                     *              只显示已经有答复的模块；否则显示所有默认模块
                     */
                    const getReplyModuleList = (defaultList: number[]) => {
                        // 查看模式且状态为已完成时，过滤出已有答复的模块
                        if (openType === 'check' && commericalValue?.commercialToolVO?.status === '90') {
                            const realReplyModuleList = commericalValue?.replyVOList?.map(item => item.replyModule || 0) || [];
                            return defaultList.filter(item => realReplyModuleList.includes(item));
                        }
                        // 默认返回完整列表
                        return defaultList;
                    };

                    /**
                     * 根据模块列表过滤并排序答复模块选项
                     * @param replyModuleList - 模块ID列表
                     */
                    const filterAndSortItems = (replyModuleList: number[]) => {
                        // 过滤：只保留在模块列表中的项
                        filteredItems = filteredItems.filter(item => replyModuleList.includes(Number(item.value)));
                        // 排序：按照配置的顺序排列
                        filteredItems.sort((a, b) => replyModuleList.indexOf(Number(a.value)) - replyModuleList.indexOf(Number(b.value)));
                    };

                    /**
                     * 咨询类型与答复模块列表的映射配置
                     * key: consultType（咨询类型）
                     * value: 对应的答复模块ID数组
                     * @description 不同咨询类型需要显示不同的答复模块
                     *              8/9: 工程报价类型，显示[方案设计, 设备选型, 商经部业务科室, 技术支持]
                     *              10: 备件报价类型，显示[备件价格库, 设备选型, 供应商]
                     */
                    const replyModuleConfig: Record<number | string, number[]> = {
                        8: [1, 2, 3, 4],  // 工程报价-新建
                        9: [1, 2, 3, 4],  // 工程报价-改造
                        10: [5, 2, 6],    // 备件报价
                    };

                    // 根据咨询类型获取对应的模块列表（默认使用类型8的配置）
                    const defaultList = replyModuleConfig[consultType || 8];
                    if (defaultList) {
                        // 获取实际需要显示的模块列表
                        const replyModuleList = getReplyModuleList(defaultList);
                        // 执行过滤和排序
                        filterAndSortItems(replyModuleList);
                    }

                    return filteredItems.map(item => {
                        const { value, label } = item
                        const replyTypeValue = value ? Number(value) : 1
                        const showSJBReplyRender = value === '3'
                            ? (nowTaskName === '商经部业务科室答复' || hasSJBYWReply)
                            : true;
                        // console.log(totalReplyForm?.[value]?.replyForm, 'totalReplyForm?.[value]?.replyForm')
                        if (!showSJBReplyRender) return null;
                        return <ApplyDom
                            key={value}
                            openType={openType}
                            replyType={replyTypeValue}
                            pricingingform={value ? totalReplyForm?.[value]?.pricingingform : pricingingform}
                            replyForm={value ? totalReplyForm?.[value]?.replyForm : replyForm}
                            checkEditPermission={checkEditPermission}
                            dict={dict}
                            captions={captions}
                            isAllDisabled={label !== nowTaskName}
                            consultType={commericalValue?.commercialToolVO?.consultType}
                        />
                    })
                })()
            }
        </div>
    </>
}