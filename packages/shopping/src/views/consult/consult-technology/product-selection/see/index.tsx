import DrawerView from "@/components/drawer-view"
import TitleBar from "@/components/title-bar";
import { Button, Descriptions, Table } from '@shared/deps/antd';
import { getShowByValue, productModelColumns, projectInfo, ProjectValue, sjbReplyColumns } from "../config";
import modules from './index.module.scss'
import { approvalColumns, Columns, DescripItem, pricingRepliesColumns, tabColumns } from "./config";
import { downloadFileFromUrl, getDictDetails } from "@/utils/common";

import { useEffect, useMemo, useRef, useState } from '@shared/deps/react';
import { ObjectMapStructure } from "@/utils/dict.handler";
import { getConsultListPage, getDetailConsult, getHistoryListPage, getOpptyProjectInfoDetail, getReplyList, singleEvaluation } from "@/api/consult/technical";
import dayjs from '@shared/deps/dayjs';
// import useCategoryOptions from "@/views/consult/consult-order/delivery/order-delivery/hooks";
import { searchTreeById } from "../cards/config";
import { FormDetail } from "../../components/form-detail";
import { orderDeliveryApprovalColumns } from "@/views/consult/consult-order/delivery/order-delivery/components/check-drawer/config";
import Template from "@/components/template";
import { useSelector } from "react-redux";
import { StoreState } from "@/store";
import { getTaskListPage } from "@/api/approval";
import { IDetailValue } from "../interface";
import FormRender, { FormInstance, Schema } from "@/components/form-render";
// import { rateReadOnly, rateSchema, rateText } from "../../components/rate-modal/config";
import { rateReadOnly, rateSchema, rateText, textAreaOnly } from '@shared/src/views/consult-technology/product-selection/components/rate-config/config'
import { message } from "antd/lib";
import { showEvaluationDom } from "@shared/src/views/consult-technology/config";

type IProps = {
    projectOpen: { open: boolean; detailValue: IDetailValue | null, type: 'see' | 'approve' }
    setProjectOpen: any
    dict: any
    onReset?: () => void
}

// const dict = await getDictDetails(
// 	`oppty_project_type,oppty_project_status,oppty_participation_mode,consult_market_conditions,consult_fixed_or_variable_frequency`,
// 	false,
// 	ObjectMapStructure
// )

export default function Index({ projectOpen, setProjectOpen, dict, onReset }: IProps) {
    const { detailValue } = projectOpen
    const [dataSource, setDataSource] = useState<Columns[]>([])
    const [projectDetail, setProjectDetail] = useState<ProjectValue>()
    const { user } = useSelector((store: StoreState) => store.counter)
    const [approvalList, setApprovalList] = useState<any>([])
    const form = useRef<FormInstance>(null)
    const [isSave, setIsSave] = useState<boolean>(false)

    const showApprovalTable = useMemo(() => {
        // 在待接单，以及后面的状态，可以查看 内部审批记录+总部接单流程的审批记录
        // if(detailValue?.status && [31,192].includes(detailValue?.status)){
        //     return false
        // }
        if (!detailValue?.processInstanceId && !detailValue?.innerProcessInstanceId && !detailValue?.processInstanceIdList?.length) {
            return false
        } else {
            return true
        }

        // if (!detailValue?.processInstanceId) {
        //     return false
        // }
    }, [detailValue, dict])

    useEffect(() => {
        detailValue?.opptyProjectId && getOpptyProjectInfoDetail({ id: detailValue?.opptyProjectId }).then(({ data }) => {
            setProjectDetail(data)
        })
    }, [detailValue])

    const evaluationDom = useMemo(() => {
        // 有评价按钮，或者已评价
        const isShow = detailValue?.isShowEvaluation || detailValue?.technologyItemDTOS?.[0]?.evaluationStatus === 2
        if (detailValue?.technologyItemDTOS?.[0]?.evaluationStatus === 2) {
            const value = detailValue?.technologyItemDTOS?.[0]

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
                        label={'服务评价'}
                        myChildren={
                            <>
                                {(detailValue?.technologyItemDTOS?.[0]?.evaluationStatus !== 2 && !isSave) && <Button
                                    type="link"
                                    onClick={async() => {
                                        const submitValue = await form?.current?.validateFields()
                                        const params = {
                                            ...submitValue,
                                            consultTechnologyId: detailValue?.id,

                                        }
                                        singleEvaluation(params).then(({ data }) => {
                                            setIsSave(true)
                                            message.success('保存成功')
                                            onReset?.()
                                        })
                                        
                                    }}>
                                    保存
                                </Button>}
                            </>}>
                    </TitleBar>
                    <FormRender
                        readOnly={detailValue?.technologyItemDTOS?.[0]?.evaluationStatus === 2 || isSave}
                        ref={form}
                        schema={rateSchema(true)}
                        widgets={{ rateReadOnly, rateText, textAreaOnly }}
                    ></FormRender>
                </div>
            }
        </>
    }, [detailValue, isSave])

    const whiteTrue = useMemo(() => {
        const rootOrgId = user.rootOrgId || ''
        return dict?.consult_technology_root_org_whitelist_config?.[rootOrgId] !== undefined
    }, [user, dict])

    useEffect(() => {
        if (showApprovalTable) {
            // getTaskListPage({ processInstanceId: detailValue?.processInstanceId }).then(({ data }) => {
            //     setApprovalList(data)
            // })
            // detailValue?.processInstanceIdList && getHistoryListPage(detailValue?.processInstanceIdList).then(({ data }) => {
            //     setApprovalList(data)
            // })

            getConsultListPage({
                processKeyList: [
                    'consult_technology_inner', ...whiteTrue ? ['consult_technology'] : []
                ],
                businessId: detailValue?.id
            }).then(({ data }) => {
                setApprovalList(data)
            })
        }
    }, [detailValue, showApprovalTable, whiteTrue])

    useEffect(() => {
        getReplyList({ consultTechnologyId: detailValue?.id }).then(({ data }) => {
            // console.log(data);
            let list = data.map((item: { action: string | undefined; actionType: string | number; }) => {
                item.action = dict?.consult_action_type?.[item.actionType]
                return item
            })
            setDataSource(list)
        })
    }, [detailValue?.id])

    return (
        <DrawerView
            width={1232}
            open={projectOpen.open}
            // ref={drawerRef}
            title={'查看'}
            onClose={() => setProjectOpen({ open: false })}
        >
            <div>
                <div style={{ marginLeft: '12px', paddingBottom: '16px', marginBottom: '16px', borderBottom: '1px solid #ecebf0' }}>
                    <div style={{ display: 'flex' }}>
                        <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px', marginRight: '30px' }}>咨询子单号：{detailValue?.technologyItemDTOS?.[0]?.code ?? '--'}</div>
                        <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px' }}>咨询单号：{detailValue?.code ?? '--'}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ color: '#666666' }}>
                            <div style={{ marginBottom: '16px' }}>申请人</div>
                            <div>{detailValue?.applicationPerson ?? '--'}</div>
                        </div>
                        <div style={{ borderLeft: '1px solid #ecebf0', width: '1px', height: '40px', margin: '0 24px' }}></div>
                        <div style={{ color: '#666666' }}>
                            <div style={{ marginBottom: '16px' }}>申请人联系电话</div>
                            <div>{detailValue?.applicationPersonPhone ?? '--'}</div>
                        </div>
                        <div style={{ borderLeft: '1px solid #ecebf0', width: '1px', height: '40px', margin: '0 24px' }}></div>
                        <div style={{ color: '#666666' }}>
                            <div style={{ marginBottom: '16px' }}>申请时间</div>
                            <div>{detailValue?.applicationTime ? dayjs(detailValue?.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</div>
                        </div>
                    </div>
                </div>
                <TitleBar label={'项目信息'}></TitleBar>
                <div style={{ margin: '0 16px' }}>
                    {projectInfo(projectDetail, dict)}
                    <Descriptions column={3} colon={false} style={{ marginTop: '16px' }}>
                        <Descriptions.Item
                            styles={{
                                label: {
                                    color: '#9D9D9D',
                                    justifyContent: 'right',
                                    width: 130,
                                    fontWeight: 'bold'
                                }
                            }}
                            label={'工程详细说明:'}
                        >
                            {detailValue?.engineeringDescription ?? '--'}
                        </Descriptions.Item>
                    </Descriptions>
                </div>

                <TitleBar label={'咨询信息'} className="mt-64"></TitleBar>
                <div className={modules['card']}>
                    <TitleBar label={'产品信息'}></TitleBar>
                    <Descriptions column={3}>
                        {/* {cateOptions && DescripItem('产品系列', <>{searchTreeById({id: 1, children: cateOptions}, detailValue.categoryId)?.name}</>)} */}
                        {/* {DescripItem('产品系列', <>{detailValue?.categoryId}</>)} */}
                        {DescripItem('产品系列', <>{detailValue?.technologyItemDTOS?.[0]?.categoryName ? detailValue?.technologyItemDTOS?.[0]?.categoryName : '/'}</>)}

                        {DescripItem('产品机型', <>{detailValue?.technologyItemDTOS?.[0]?.model ? detailValue?.technologyItemDTOS?.[0]?.model : '/'}</>)}
                    </Descriptions>
                    <TitleBar label={'咨询内容'} style={{ marginTop: '64px' }}></TitleBar>
                    <Descriptions column={3}>
                        {DescripItem('选型需求', <>{detailValue?.technologyItemDTOS?.[0]?.selectionRequirement}</>)}
                    </Descriptions>
                    <Descriptions column={3} style={{ margin: '16px 0' }}>
                        {DescripItem('附件', <div>{detailValue?.technologyItemDTOS?.[0]?.file ? getShowByValue(detailValue?.technologyItemDTOS?.[0]?.file) : '--'}</div>)}
                    </Descriptions>
                    <Descriptions column={3}>
                        {
                            detailValue?.technologyItemDTOS?.[0]?.consultPricingInfo === true && DescripItem('同时咨询', <>核价信息</>)
                        }
                    </Descriptions>
                    {/* 以下内容完结了才会展示 */}

                    {
                        // 已完结才能看答复内容 216 217也为完结状态
                        detailValue?.technologyReply && (detailValue?.status === 90 || detailValue?.status === 216 || detailValue?.status === 217) &&
                        <div style={{ marginTop: '64px' }}>
                            <TitleBar label={'商经部最终答复销售公司'}></TitleBar>
                            <FormDetail columns={productModelColumns(
                                // selectionReport
                                {
                                    productType: { check: true, edit: true }, //产品类型
                                    referenceModel: { check: true, edit: true }, //参考型号
                                    referenceModelMaterialCode: { check: true, edit: true }, //参考型号物料编码
                                    applicationModel: { check: true, edit: true }, //申请型号
                                    series: { check: true, edit: true }, //产品系列
                                    selectionReport: { check: true, edit: true }, //选型报告/参数表文件
                                    instruction: { check: true, edit: true }, // 说明
                                    deliveryCycle: { check: true, edit: true }, // 交货周期日
                                    financialQuotation: { check: true, edit: true } //财务报价
                                }, dict
                            )} datas={detailValue?.technologyReply}></FormDetail>
                            {/* 旧数据没有technologyConsultReplyType，展示。存在technologyConsultReplyType不为2或者3，才展示 */}
                            {/* technologyConsultReplyType只能拿到商经部的，商技部的拿不到，还是得用detailValue?.pricingReplies有无判断是否显示 */}
                            {
                                detailValue?.technologyItemDTOS?.[0]?.consultPricingInfo &&
                                (!detailValue?.technologyReply?.technologyConsultReplyType || detailValue?.technologyReply?.technologyConsultReplyType && ![2, 3]?.includes(detailValue?.technologyReply?.technologyConsultReplyType)) &&
                                detailValue?.pricingReplies &&
                                <div style={{ display: 'flex' }}>
                                    <div style={{ display: 'block', width: '130px', textAlign: 'right', color: '#999', fontWeight: 'bold' }}>核价物料信息：</div>
                                    <Table
                                        style={{ maxWidth: 'calc(100% - 140px)' }}
                                        columns={pricingRepliesColumns(dict)}
                                        rowKey={(record: any) => record.id}
                                        dataSource={detailValue?.pricingReplies}
                                        pagination={false}
                                    ></Table>
                                </div>
                            }
                            {/*  */}
                            <FormDetail columns={sjbReplyColumns(
                                // selectionReport
                                {
                                    replyContent: { check: true, edit: true }, // 商经部答复内容
                                    file: { check: true, edit: true }            // 附件
                                }, dict
                            )} datas={detailValue?.technologyReply}></FormDetail>
                        </div>}
                </div>

                {showEvaluationDom && evaluationDom}

                {
                    dataSource && dataSource?.length > 0 &&
                    <div className="mt-64">
                        <TitleBar label={'答复进度'}></TitleBar>
                        <Table
                            rowKey={'id'}
                            pagination={false}
                            columns={tabColumns}
                            dataSource={dataSource}
                        />
                    </div>
                }
                <Template open={showApprovalTable}>
                    <div className="mt-64">
                        <TitleBar label="审批记录" />
                        <Table
                            rowKey={'id'}
                            pagination={false}
                            columns={approvalColumns}
                            dataSource={approvalList}
                        />
                    </div>
                </Template>
                {/* <Template open={true}> */}
                {/* <div className="mt-64">
                        <TitleBar label="审批记录" />
                        <Table
                            pagination={false}
                            columns={orderDeliveryApprovalColumns}
                            dataSource={[]}
                        />
                    </div> */}
                {/* </Template> */}
            </div>
        </DrawerView>
    )
}