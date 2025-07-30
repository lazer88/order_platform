import TitleBar from "@/components/title-bar"
import { Button, Descriptions, Form, Space, message } from '@shared/deps/antd'
import { DescripItem, IOpptyPermissionKeyRes, consultFormConfig, dict, getShowByValue, pricingColumns, productModelColumns, projectInfo, searchTreeById } from "./config"
import { useContext, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { AContext } from '@/views/consult/components/approval'
import { useLocation } from "react-router-dom"
import { queryTaskFormFieldPermission } from "@/api/order-management/order/approve"
import modules from './index.module.scss'
import FormRender, { FormInstance } from "@/components/form-render"
import ProductType from './compoments/product-type'
import { getCommodityCategoryTree, getOpptyProjectInfoDetail, technologyApprovalCompleteTask, viewTechnologicalConsult, checkTechnologicalConsult } from "@/api/consult/technical"
import dayjs from '@shared/deps/dayjs'
import { FormDetail } from "@/views/auth-management/common-components/form-detail"
import { cloneDeep } from '@shared/deps/lodash'
import ExpandableTable from "./compoments/pricing-dom"
import { useMemoizedFn } from '@shared/deps/ahooks'
import { IConsultTechnology, IProjectDetail, ISeriesTree, ITechnologyItem, ITechnologyReply, ITechnologyReplyPricingDTOS, PContextProps } from "./interface"
import { SetState } from '@shared/deps/ahooks'
import type { FCP as AFCP } from '@/components/approval'
import { debounce, throttle } from '@shared/deps/lodash'

interface Item {
    key: string;
    name: string;
    age?: number;
    address: string;
}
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
    }>,
}

export enum REPLY_TYPE {
    /**核价物料信息vo*/
    PRICINGREPLIES = 'technologyReplyPricingDTOS',
}

export default function Index(props: IProps) {
    const [pricingingform] = Form.useForm()
    const { onUpdateConfig, openType, state } = props
    const consultForm = useRef<FormInstance>(null)
    const { toggle, onAsyncInit, onParamsHandler, onCancel, onSetApprovalState } = useContext(AContext)
    const [projectDetail, setProjectDetail] = useState<IProjectDetail>()
    const [seriesName, setSeriesName] = useState('')
    // const { state } = useLocation()
    const [consultTechnology, setConsultTechnology] = useState<IConsultTechnology>()
    const [technologyItem, setTechnologyItem] = useState<ITechnologyItem>()
    const [technologyReply, setTechnologyReply] = useState<ITechnologyReply>()
    const [technologyReplyPricingDTOS, setTechnologyReplyPricingDTOS] = useState<{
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
    const watch = {
        referenceModel: (e: {
            value: number
            label?: string
            productionCode?: string
            commodityCode?: string
            series: string
        }) => {
            // console.log(seriesTree);
            // console.log(technologyItem);

            if (e.label) {
                consultForm?.current?.setValues({
                    referenceModelMaterialCode: e.productionCode || e.commodityCode,
                    series: e.series
                })
            } else {
                consultForm?.current?.setValues({
                    referenceModelMaterialCode: '',
                    series: technologyItem?.categoryName ? technologyItem?.categoryName :seriesTree && searchTreeById({ id: 1, children: seriesTree }, technologyItem?.categoryId)?.name
                })
            }
        },
        // applicationModel: (e: any) => {
        //     console.log(e)
        // }
    }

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
                financialQuotation: { check: true, edit: true } //财务报价
            },
            technologyReplyPricingDTOS: {
                technologyReplyPricingDTOS: { check: true, edit: true } //核价物料信息
            },
        }

        permissionKey?.uneditableFieldTags?.forEach((i: string) => {
            Object.values(data).map(v => {
                if (v[i]) {
                    v[i].edit = false
                }
            })
        })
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

    useEffect(() => {
        if (state?.id) {
            toggle?.()
            onAsyncInit?.()
                .then(res => {
                    // console.log( 'resssssssssss',res);
                    if (res?.taskKey) {
                        setTaskKey(res?.taskKey)
                    }
                    // getOrderApproveDetail(state?.id)
                    const checkMethod = async (id: number | string) => {
                        const endData = openType === 'approve' ? await viewTechnologicalConsult(id) : await checkTechnologicalConsult(id)
                        return endData
                    }
                    checkMethod(state?.id).then(async ({ data }) => {
                        pricingingform.setFieldsValue({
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
                        let technologyReply = data?.technologyReply
                        let editTechnologyReply = cloneDeep(technologyReply)
                        let referenceModelMaterialCode = editTechnologyReply?.referenceModelMaterialCode?.split('/')
                        if (technologyReply !== null) {
                            technologyReply.projectType = dict?.oppty_project_type?.[technologyReply.projectType]
                            technologyReply.referenceModelMaterialCode =
                                referenceModelMaterialCode?.length > 1
                                    ? referenceModelMaterialCode[1]
                                    : referenceModelMaterialCode?.[0]
                        }
                        setTechnologyReply(technologyReply)
                        setTechnologyReplyPricingDTOS({
                            pricingReplies: data?.technologyReplyPricingDTOS
                        })
                        if (data?.technologyReplyPricingDTOS) {
                            pricingingform?.setFieldsValue({
                                materialDetailList: data?.technologyReplyPricingDTOS
                            })
                        }
                        if (editTechnologyReply?.selectionReport) {
                            editTechnologyReply.selectionReport = JSON.parse(editTechnologyReply.selectionReport)?.map((v: { fileUrl: string; fileName: string }) => ({
                                src: v.fileUrl,
                                name: v.fileName
                            }))
                        }
                        if (editTechnologyReply?.productType) {
                            // 参考型号为直接填写的时候，没有referenceModelCommodityId，参考型号referenceModel的label和产品系列series都要区别显示
                            editTechnologyReply.productType = String(editTechnologyReply.productType)
                            // editTechnologyReply.series = editTechnologyReply?.referenceModelCommodityId ? editTechnologyReply.series : searchTreeById({ id: 1, children: res.data }, data?.technologyItem?.categoryId)?.name
                            editTechnologyReply.series = editTechnologyReply?.referenceModelCommodityId ? editTechnologyReply.series : data?.technologyItem?.categoryName
                            editTechnologyReply.referenceModel = {
                                series: editTechnologyReply?.series,
                                category: editTechnologyReply?.categoryId,
                                commodityModel: editTechnologyReply?.referenceModel,
                                commodityId: editTechnologyReply?.referenceModelCommodityId,
                                commodityCode: referenceModelMaterialCode?.[0],
                                productionCode: referenceModelMaterialCode?.[1],
                                label: editTechnologyReply?.referenceModelCommodityId ? `${editTechnologyReply?.series ? editTechnologyReply?.series + '/' : ''}${editTechnologyReply?.referenceModel ? editTechnologyReply?.referenceModel + '/' : ''
                                    }${editTechnologyReply?.referenceModelMaterialCode}` : editTechnologyReply?.referenceModel
                            }
                            editTechnologyReply.referenceModelMaterialCode =
                                referenceModelMaterialCode?.length > 1
                                    ? referenceModelMaterialCode[1]
                                    : referenceModelMaterialCode?.[0]
                        }
                        consultForm?.current?.setValues(editTechnologyReply)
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

                        setSeriesName(data?.technologyItem?.categoryName ? data?.technologyItem?.categoryName :searchTreeById({ id: 1, children: res.data }, data?.technologyItem?.categoryId)?.name)

                    })
                    if (state?.processInstanceId) {
                        queryTaskFormFieldPermission({
                            processInstanceId: state?.processInstanceId,
                            taskKey: res?.taskKey
                        }).then(({ data }) => {
                            setPermissionKey(data)
                        })
                    }

                })
                .finally(toggle)
        }
    }, [state?.id])
    const onSubmitData = useMemoizedFn(async () => {
        onParamsHandler?.().then(async params => {
            // console.log(params);
            let endParams: any = {}
            // 驳回不校验表单数据，也不传表单数据
            if (params?.actionType === 2) {
                endParams = {
                    actTaskHandleDTO: { ...params },
                    id: props?.detail?.id,
                }
            } else {
                const consultRes = await consultForm?.current?.validateFields()
                const replyPricing = await pricingingform.validateFields()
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
                let file = consultRes?.selectionReport ?? []
                endParams = {
                    actTaskHandleDTO: { ...params },
                    id: props?.detail?.id,
                    technologyReplyDTO: {
                        applicationModel: consultRes.applicationModel?.commodityModel || consultRes.applicationModel?.value,
                        applicationModelCommodityId: consultRes.applicationModel?.commodityId,
                        categoryId: consultRes.referenceModel?.category,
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
                        selectionReport: JSON.stringify(
                            file?.map((v: { name: string; src: string }) => ({
                                fileName: v.name,
                                fileUrl: v.src
                            }))
                        ),
                        series: consultRes?.series,
                    },
                    technologyReplyPricingDTOS: replyPricing?.materialDetailList
                }
                for(let i in checkEditPermission.deliveryReply){
                    if(checkEditPermission.deliveryReply[i].edit === false){
                        endParams.technologyReplyDTO[i] = undefined
                    }
                }
                for(let i in checkEditPermission.technologyReplyPricingDTOS){
                    if(checkEditPermission.technologyReplyPricingDTOS[i].edit === false){
                        endParams.technologyReplyPricingDTOS = undefined
                    }
                }
            }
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

    const prictDommm = useMemo(() => {
        return (
            <Form form={pricingingform}>
                <ExpandableTable form={pricingingform} type="edit" dict={dict}></ExpandableTable>
                <div style={{ color: '#ff4d4f' }}>{errorText}</div>
            </Form>
        )
    }, [technologyReplyPricingDTOS, errorText])

    const applyDom = useMemo(() => {
        return (
            <>
                {
                    // 查看
                    openType === 'check' ?
                        technologyReply?.id &&
                        <>
                            <TitleBar label={'答复内容'} style={{ marginTop: '48px' }}></TitleBar>
                            <FormDetail
                                columns={productModelColumns(checkEditPermission.deliveryReply)}
                                datas={technologyReply}></FormDetail>
                            {
                                // 是核价，可查看
                                technologyItem?.consultPricingInfo && Object.values(checkEditPermission?.technologyReplyPricingDTOS).findIndex(v => v.check) > -1 ?
                                    <>
                                        <TitleBar label="核价物料信息" style={{ marginTop: '48px' }}></TitleBar>
                                        <FormDetail
                                            columns={pricingColumns(
                                                checkEditPermission[REPLY_TYPE.PRICINGREPLIES],
                                                // technologyReplyPricingDTOS
                                            )}
                                            labelStyle={{ width: '0px' }}
                                            datas={technologyReplyPricingDTOS}
                                        ></FormDetail>
                                        <div style={{ marginBottom: '45px' }}></div>
                                    </> : <></>
                            }
                        </>
                        :
                        <>
                            <TitleBar label={'答复内容'} style={{ marginTop: '48px' }}></TitleBar>
                            <FormRender
                                ref={consultForm}
                                schema={consultFormConfig(checkEditPermission, 'deliveryReply')}
                                widgets={{ ProductType }}
                                watch={watch}
                            ></FormRender>
                            {
                                // 是核价，可编辑
                                technologyItem?.consultPricingInfo ? (
                                    Object.values(checkEditPermission?.technologyReplyPricingDTOS).findIndex(v => v.edit) > -1 ?
                                        <>
                                            <TitleBar label={'核价物料信息'} style={{ marginTop: '48px' }}></TitleBar>
                                            {prictDommm}
                                        </> : Object.values(checkEditPermission?.technologyReplyPricingDTOS).findIndex(v => v.check) > -1 ?
                                            <>
                                                <TitleBar label="核价物料信息" style={{ marginTop: '48px' }}></TitleBar>
                                                <FormDetail
                                                    columns={pricingColumns(
                                                        checkEditPermission[REPLY_TYPE.PRICINGREPLIES],
                                                        // technologyReplyPricingDTOS
                                                    )}
                                                    labelStyle={{ width: '0px' }}
                                                    datas={technologyReplyPricingDTOS}
                                                ></FormDetail>
                                                <div style={{ marginBottom: '45px' }}></div>
                                            </> : <></>
                                ) : <></>
                            }
                        </>
                }
            </>
        )
    }, [
        openType,
        technologyReply,
        technologyItem,
        technologyReplyPricingDTOS,
        prictDommm
    ])
    return (
        <div className={modules['right']}>
            <div style={{ marginLeft: '12px', paddingBottom: '16px', marginBottom: '16px', borderBottom: '1px solid #ecebf0' }}>
                <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '8px' }}>咨询单号：{consultTechnology?.code}</div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ color: '#666666' }}>
                        <div style={{ marginBottom: '16px' }}>申请人</div>
                        <div>{consultTechnology?.applicant}</div>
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
                    {applyDom}
                </div>

            </div>
        </div>
    )
}

