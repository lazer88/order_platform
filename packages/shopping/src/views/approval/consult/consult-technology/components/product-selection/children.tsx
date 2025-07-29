import TitleBar from "@/components/title-bar"
import { Button, Descriptions, Form, Space, message } from '@shared/deps/antd'
import { DescripItem, IOpptyPermissionKeyRes, consultFormConfig, dict, getShowByValue, pricingColumns, productModelColumns, projectInfo, searchTreeById } from "./config"
import { useContext, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { AContext } from '../approval'
import { useLocation } from "react-router-dom"
// import { queryTaskFormFieldPermission } from "@/api/order-management/order/approve"
import modules from './index.module.scss'
import FormRender, { FormInstance } from "@/components/form-render"
import ProductType from './components/product-type'
import { getCommodityCategoryTree, getDetailConsult, getOpptyProjectInfoDetail, technologyApprovalCompleteTask, viewTechnologicalConsult } from "@/api/consult/technical"
import dayjs from '@shared/deps/dayjs'
// import { FormDetail } from "@/views/auth-management/common-components/form-detail"
import { cloneDeep } from '@shared/deps/lodash'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { IConsultTechnology, IProjectDetail, ISeriesTree, ITechnologyItem, ITechnologyReply, ITechnologyReplyPricingDTOS, PContextProps } from "./interface"
import { SetState } from '@shared/deps/ahooks'
import type { FCP as AFCP } from '@/components/approval'
import { queryTaskFormFieldPermission } from "@/api/order"
import { FormDetail } from "@/views/consult/consult-technology/components/form-detail"
import ExpandableTable from "./components/expandable-table"

interface Item {
    key: string;
    name: string;
    age?: number;
    address: string;
}

interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
    editing: boolean;
    dataIndex: string;
    title: any;
    inputType: 'number' | 'text';
    record: Item;
    index: number;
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
        id?: number | string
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
    const [seriesTree, setSeriesTree] = useState<ISeriesTree>()
    const watch = {
        referenceModel: (e: {
            value: number
            label?: string
            productionCode?: string
            commodityCode?: string
            series: string
        }) => {
            console.log(seriesTree);
            console.log(technologyItem);
            
            if (e.label) {
                consultForm?.current?.setValues({
                    referenceModelMaterialCode: e.productionCode || e.commodityCode,
                    series: e.series
                })
            }else{
                consultForm?.current?.setValues({
                    referenceModelMaterialCode: '',
                    series: searchTreeById({ id: 1, children: seriesTree }, technologyItem?.categoryId)?.name
                })
            }
        },
        applicationModel: (e: any) => {
            console.log(e)
        }
    }

    // 检测是否有权限查看
    const checkEditPermission = useMemo(() => {
        const data: Record<any, Record<any, { check: boolean; edit?: boolean; name?: string }>> = {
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
        // 如果是查看，所有的可编辑变成不可编辑
        // if (openType == 'check') {
        // 	Object.values(data).map(v => {
        // 		Object.values(v)?.map(val => {
        // 			val.edit = false
        // 		})
        // 	})
        // }
        return data

    }, [permissionKey, taskKey])

    useEffect(() => {
        if (state?.id) {
            toggle?.()
            onAsyncInit?.()
                .then(res => {
                    console.log( 'resssssssssss',res);
                    if(res?.taskKey){
                        setTaskKey(res?.taskKey)
                    }
                    // getOrderApproveDetail(state?.id)
                    getDetailConsult(state?.id).then(async ({ data }) => {
                        pricingingform.setFieldsValue({
                            materialDetailList: [
                                {
                                    type: '3',
                                }
                            ]
                        })
                        let consultTechnology = data
                        setConsultTechnology({...consultTechnology, applicant: consultTechnology?.applicationPerson})
                        const res = await getCommodityCategoryTree()   
                        setSeriesTree(res?.data)
                        setTechnologyItem(data?.technologyItemDTOS?.[0])
                        if (data?.opptyProjectId) {
                            // setProjectDetail
                            getOpptyProjectInfoDetail({ id: data?.opptyProjectId }).then(({ data }) => {
                                setProjectDetail({
                                    ...data,
                                    id: data?.opptyProjectId,
                                    engineeringDescription: data?.engineeringDescription
                                })
                            })
                        }
                        
                        setSeriesName(searchTreeById({ id: 1, children: res.data }, data?.technologyItemDTOS?.[0]?.categoryId)?.name)
                        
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
    const onSubmitData = useMemoizedFn( async () => {
        onParamsHandler?.().then(async params => {
            console.log(params);
            let endParams = {}
            // 驳回不校验表单数据，也不传表单数据
            if (params?.actionType === 2) {
                endParams = {
                    actTaskHandleDTO: { ...params },
                    id: props?.detail?.id,
                }
            } else {
                endParams = {
                    actTaskHandleDTO: { ...params },
                    id: props?.detail?.id,
                }
            }
            technologyApprovalCompleteTask(endParams).then(({ data }) => {
                message.success('审批成功')
                props?.setProjectOpen({ open: false })
                props?.onReset()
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
                            <Button type="primary" ghost onClick={() => props?.setProjectOpen({ open: false, id: undefined })}>
                                取消
                            </Button>
                            <Button type="primary" onClick={onSubmitData}>
                                提交
                            </Button>
                        </Space>
                    ),
                    okButtonProps: void 0,
                    cancelButtonProps: void 0
                })
            }
        }
    }, [onUpdateConfig])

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
                                                technologyReplyPricingDTOS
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
                                                        technologyReplyPricingDTOS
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
                {projectInfo(projectDetail)}
            </Descriptions>
            <div >
                <TitleBar label={'咨询信息'} className="mt-64"></TitleBar>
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
                    <Descriptions column={3} style={{ margin: '16px 0'}}>
                        {DescripItem('附件', <>{technologyItem?.file ? getShowByValue(technologyItem?.file) : '--'}</>)}
                    </Descriptions>
                    <Descriptions column={3}>
                        {
                            technologyItem?.consultPricingInfo === true && DescripItem('同时咨询', <>核价信息</>)
                        }
                    </Descriptions>
                    {/* {applyDom} */}
                </div>

            </div>
        </div>
    )
}

