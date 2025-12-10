import TitleBar from "@/components/title-bar"
import { Button, Descriptions, Form, Space, Table, message } from '@shared/deps/antd'
import { DescripItem, IOpptyPermissionKeyRes, changeFileValue, checkTechReply, defaultPermissionData, getShowByValue, projectInfo, searchTreeById, setReplyData, setReplyDataCheck, setReplyDataEdit, warningColumns } from "./config"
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
import ApplyDomV2 from "./components/apply-dom-v2"
import ConfirmModal from "@shared/src/components/confirm-modal"
import { ACP } from './components/approval/interface'
import { IResponseData } from "../../login/interface"
import { getReferDetailTech } from "@/api/consult/order"
import { oldSubmit } from './submit-config'
import { applyDomV2Submit } from './submit-config-v2'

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
    const { onUpdateConfig, openType, state, AContext, queryTaskFormFieldPermission, commodityPageForConsultOrderV2, commodityPageForConsultOrderV3, setProjectOpen, detail, onReset } = props
    // 商经部
    const commerceEconomics = {
        isReplyForm: useRef<FormInstance>(null),
        consultForm: useRef<FormInstance>(null),
        techReplyForm: useRef<FormInstance>(null),
        addConsultForm: useRef<FormInstance>(null),
        replyMethod: useRef<FormInstance>(null),        // 答复方式
        handleReply: useRef<FormInstance>(null),        // 直代签商经部处理 商经部答复内容
        otherHandleReply: useRef<FormInstance>(null)    // 直代签商经部处理 商经部其他科室答复内容
    }
    const [pricingingform] = Form.useForm()
    const { isReplyForm, consultForm, techReplyForm, addConsultForm, replyMethod, handleReply, otherHandleReply } = commerceEconomics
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

    // 商经部其他科室答复
    const [otherSJBOpen, setOtherSJBOpen] = useState(false)

    // 直代签标志
    const [isShowApplyDomV2, setIsShowApplyV2] = useState(false)

    // 检测是否有权限查看
    const checkEditPermission = useMemo(() => {
        const defaultPermissionData: Record<string, Record<string, { check: boolean; edit?: boolean; name?: string }>> = {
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
                technologyConsultReplyType: { check: true, edit: true },
                // 商经部其他科室答复
                businessInternalInstruction: { check: true, edit: true },	// 转给商经部其他科室内容
                businessInternalFile: { check: true, edit: true },	// 转给商经部其他科室附件

                internalReplyContent: { check: true, edit: true },	// 商经部其他科室答复
                internalFile: { check: true, edit: true },	// 商经部其他科室附件
            },
            technologyReplyPricingDTOS: {
                technologyReplyPricingDTOS: { check: true, edit: true }, //核价物料信息
            },
            technologyReplySjbVO: {
                technologyReplySjbVO: { check: true, edit: true }, // 商技部答复
            }
        }
        const data: Record<string, Record<string, { check: boolean; edit?: boolean; name?: string }>> = defaultPermissionData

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

    // 设置商技部信息
    const setSJbValue = (editTechnologyReplySjbVO: any, categoryName?: string, technologyReplyPricingSjbVOList?: any) => {
        // 答复类型
        commerceReplyMethod?.current?.setValueByPath('technologyConsultReplyTypeSjb', editTechnologyReplySjbVO?.technologyConsultReplyType ? editTechnologyReplySjbVO?.technologyConsultReplyType : 1)
        commerceConsultForm?.current?.setValues(setReplyDataEdit(editTechnologyReplySjbVO, categoryName || ''))
        // 更新条件变量到审批模板中
        onVariablesMapChange && onVariablesMapChange?.({
            technologyConsultReplyType: editTechnologyReplySjbVO?.technologyConsultReplyType ? editTechnologyReplySjbVO?.technologyConsultReplyType : 1
        })                        
        if(editTechnologyReplySjbVO?.technologyConsultReplyType && [2, 3].includes(editTechnologyReplySjbVO?.technologyConsultReplyType) ){
            setReplyMethodOpen(false)
        }
        commerceAddConsultForm?.current?.setValues({
            file: editTechnologyReplySjbVO?.file ? JSON.parse(editTechnologyReplySjbVO?.file)?.map((v: { fileUrl: string; fileName: string }) => ({
                src: v.fileUrl,
                name: v.fileName
            })) : undefined,
            replyContent: editTechnologyReplySjbVO?.replyContent
        })
        setTechnologyReplyPricingSJBDTOS({
            pricingReplies: technologyReplyPricingSjbVOList
        })
        if (technologyReplyPricingSjbVOList) {
            pricingingSJBform?.setFieldsValue({
                materialDetailList: technologyReplyPricingSjbVOList?.map((item: { type: number | string }) => {
                    return {
                        ...item,
                        type: String(item.type)
                    }
                })
            })
        }
    }

    const applyV2SetState = (technologyReply: ITechnologyReply, editTechnologyReplySjbVO: any, categoryName?: string, technologyReplyPricingSjbVOList?: any) => {
        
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
        setSJbValue(editTechnologyReplySjbVO, categoryName, technologyReplyPricingSjbVOList)
    }

    useEffect(() => {
        if (state?.id) {
            toggle?.()
            onAsyncInit?.()
                .then(res => {
                    if (res?.taskKey) {
                        setTaskKey(res?.taskKey)
                    }
                    const taskName = res?.taskName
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
                        setSJbValue(editTechnologyReplySjbVO, data?.technologyItem?.categoryName, data?.technologyReplyPricingSjbVOList)
                        const appV2TechnologyReplyPricingSjbVOList = data?.technologyReplyPricingSjbVOList
                        if (data?.consultTechnology?.opptyProjectId) {
                            // setProjectDetail
                            getOpptyProjectInfoDetail({ id: data?.consultTechnology?.opptyProjectId }).then(({ data }) => {
                                setProjectDetail({
                                    ...data,
                                    id: consultTechnology?.opptyProjectId,
                                    engineeringDescription: consultTechnology?.engineeringDescription
                                })
                                {/* // 总部代签 总部参与方式 = 总部直签 | 总部代签 | 总部直签工程商; 总部参与方式 !== 销售公司直接操作 1130版本之前的用销售公司的逻辑，不为1130的才可用直代签 */}
                                // const openV2 = (data?.participationMode && ![4]?.includes(data?.participationMode) && !consultTechnology?.remark?.includes('20251130'))
                                const mode = data?.participationMode;
                                const isNotMode4 = mode != null && ![4].includes(mode);
                                const hasNoMagicRemark = !consultTechnology?.remark?.includes('20251130');
                                const openV2 = isNotMode4 && hasNoMagicRemark;
                                setIsShowApplyV2(openV2)
                                if(openV2){
                                    setSJBOpen(false)
                                    applyV2SetState(technologyReply, editTechnologyReplySjbVO, data?.technologyItem?.categoryName, appV2TechnologyReplyPricingSjbVOList)
                                    
                                }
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
    
    const onSubmitData = useMemoizedFn(async () => {
        const params = { 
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
            setModalData,
            handleReply,
            otherHandleReply
        }
        isShowApplyDomV2 ? applyDomV2Submit(params) : oldSubmit(params)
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
                <div style={{ display: 'flex'}}>
                    <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px', marginRight: '30px' }}>咨询子单号：{technologyItem?.code ?? '--'}</div>
                    <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px' }}>咨询单号：{consultTechnology?.code ?? '--'}</div>
                </div>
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
                            {
                                isShowApplyDomV2 ? <ApplyDomV2
                                    openType={openType}
                                    technologyReply={technologyReply}
                                    checkEditPermission={checkEditPermission}
                                    replyType={1}
                                    handleReply={handleReply}
                                    isAllDisabled={false}
                                    setOtherSJBOpen={setOtherSJBOpen}
                                    setSJBOpen={setSJBOpen}
                                    onVariablesMapChange={onVariablesMapChange}
                                ></ApplyDomV2> : <ApplyDom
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
                            }
                            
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
                            {/* 商经部其他科室答复 */}
                            {
                                otherSJBOpen && checkEditPermission?.deliveryReply?.internalReplyContent?.check && <ApplyDomV2
                                    openType={openType}
                                    technologyReply={technologyReply}
                                    checkEditPermission={checkEditPermission}
                                    replyType={4}
                                    handleReply={handleReply}
                                    isAllDisabled={false}
                                    otherHandleReply={otherHandleReply}
                                    setOtherSJBOpen={setOtherSJBOpen}
                                ></ApplyDomV2>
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
                                    // 有是否需要商技部编辑权限的时候，且选是的时候不可编辑 或者 有商技部编辑权限 或者 有转给其他科室答复编辑权限
                                    isAllDisabled={(checkEditPermission?.deliveryReply?.needTechReply?.edit && SJBOpen) || checkEditPermission?.technologyReplySjbVO?.technologyReplySjbVO?.edit || checkEditPermission?.deliveryReply?.businessInternalInstruction?.edit}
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
                        </div>
                    </>
                }

            </div>
        </div>
    )
}

