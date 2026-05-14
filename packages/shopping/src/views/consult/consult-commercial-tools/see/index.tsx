import DrawerView from "@/components/drawer-view";
import TitleBar from "@/components/title-bar";
import { projectInfo, ProjectValue } from "../../consult-technology/product-selection/config";
import { useEffect, useMemo, useState } from "@shared/deps/react";
import { Button, Descriptions, Table } from "@shared/deps/antd";
import { getConsultListPage, getOpptyProjectInfoDetail } from "@/api/consult/technical";
import { IDetailValue, IProjectOpen } from "../interface";
import dayjs from "@shared/deps/dayjs";
import ApplyDetailInfo from "@shared/src/views/consult-commercial-tools/compoents/apply-detail-info";
import ConsultInfo from '@shared/src/views/consult-commercial-tools/compoents/consult-info'
import { approvalColumns, Columns, DescripItem, pricingRepliesColumns, tabColumns } from "@/views/consult/consult-technology/product-selection/see/config";
import { consultCommercialToolReplyList, consultTechnologyReplyPricingPageByItemId, exportMaterialList, getViewConsultCommercialToolDetail } from "@/api/consult/commercial-tool";
import { useSelector } from "react-redux";
import { StoreState } from "@/store";
import Template from "@/components/template";
import { approvalTabColumns, dict, replyDTOColumns } from "../config";
import modules from './index.module.scss'
import { getShowByValue } from "@shared/src/views/consult-technology/product-selection/config";
import { SetState } from "@shared/deps/ahooks";
import { downloadFileFromStream } from "@/utils";

type IProps = {
    projectOpen: IProjectOpen
    setProjectOpen: SetState<IProjectOpen>
}

export default function Index({ projectOpen, setProjectOpen }: IProps) {
    // const { detailValue } = projectOpen
    const [detailValue, setDetailValue] = useState<IDetailValue>()
    const [dataSource, setDataSource] = useState<Columns[]>([])
    const [projectDetail, setProjectDetail] = useState<ProjectValue>()
    const { user } = useSelector((store: StoreState) => store.counter)
    const [approvalList, setApprovalList] = useState<any>([])
    const showApprovalTable = useMemo(() => {
        // 在待接单，以及后面的状态，可以查看 内部审批记录+总部接单流程的审批记录
        if (!detailValue?.processInstanceId && !detailValue?.innerProcessInstanceId && !detailValue?.processInstanceIdList?.length) {
            return false
        } else {
            return true
        }
    }, [detailValue])

    const [downLoading, setDownLoading] = useState<boolean>(false)

    const whiteTrue = useMemo(() => {
        const rootOrgId = user.rootOrgId || ''
        return dict?.consult_commercial_tool_root_org_whitelist_config?.[rootOrgId] !== undefined
    }, [user, dict])

    useEffect(() => {
        if (showApprovalTable) {
            getConsultListPage({
                processKeyList: [
                    ...whiteTrue ? ['consult_commercial_tool'] : []
                ],
                businessId: detailValue?.commercialToolVO?.id
            }).then(({ data }) => {
                setApprovalList(data)
            })
        }
    }, [detailValue, showApprovalTable, whiteTrue])

    useEffect(() => {
        detailValue?.commercialToolVO?.opptyProjectId && getOpptyProjectInfoDetail({ id: detailValue?.commercialToolVO?.opptyProjectId }).then(({ data }) => {
            setProjectDetail(data)
        })
    }, [detailValue])

    useEffect(() => {
        detailValue?.commercialToolVO?.id && consultCommercialToolReplyList({ consultCommercialToolId: detailValue?.commercialToolVO?.id }).then(({ data }) => {
            // console.log(data);
            let list = data.map((item: { action: string | undefined; actionType: string | number; }) => {
                item.action = dict?.consult_action_type?.[item.actionType]
                return item
            })
            setDataSource(list)
        })
    }, [detailValue?.commercialToolVO?.id])

    useEffect(() => {
        projectOpen?.id && getViewConsultCommercialToolDetail(projectOpen?.id).then(({ data }) => {
            setProjectOpen({
                open: true,
                type: 'see'
            })
            setDetailValue({
                ...data,
                processInstanceId: projectOpen?.processInstanceId,
                processInstanceIdList: projectOpen?.processInstanceIdList,
                replyVOList: data?.replyVOList?.reverse()
            })
        })
    }, [projectOpen?.id])

    return (
        <DrawerView
            width={1232}
            open={projectOpen.open}
            // ref={drawerRef}
            title={'查看'}
            onClose={() => setProjectOpen({ open: false })}
        >
            <div>
                <ApplyDetailInfo
                    itemCode={detailValue?.itemInfoVO?.code}
                    code={detailValue?.commercialToolVO?.code}
                    applicant={detailValue?.applicationPerson}
                    applicationPersonPhone={detailValue?.applicationPersonPhone}
                    applicationTime={detailValue?.commercialToolVO?.applicationTime}
                />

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
                            {detailValue?.commercialToolVO?.engineeringDescription ?? '--'}
                        </Descriptions.Item>
                    </Descriptions>
                </div>
                <ConsultInfo
                    seriesName={detailValue?.itemInfoVO?.categoryName}
                    selectionRequirement={detailValue?.itemInfoVO?.technologyRequirement}
                    isFactory={detailValue?.itemInfoVO?.isSpecifiedManufacturer}
                    factoryName={detailValue?.itemInfoVO?.specifiedManufacturer}
                    file={detailValue?.itemInfoVO?.file}
                    consultType={detailValue?.commercialToolVO?.consultType}
                    referConsultTechnologyId={detailValue?.itemInfoVO?.referConsultTechnologyId}
                    equipmentModel={detailValue?.itemInfoVO?.equipmentModel}
                    equipmentModelMaterialCode={detailValue?.itemInfoVO?.equipmentModelMaterialCode}
                    consultMaterialList={detailValue?.itemInfoVO?.consultMaterialList}
                    consultTechnologyReplyPricingPageByItemId={consultTechnologyReplyPricingPageByItemId}
                />
                {
                    detailValue?.replyVOList && detailValue?.replyVOList?.length > 0 && <>
                        <TitleBar label={'答复信息'}></TitleBar>
                        <div className={modules['card']}>
                            {
                                detailValue?.replyVOList?.map((item, index) => {
                                    return <div className={`${modules['form-list-item-title']} ${index !== detailValue.replyVOList.length - 1 ? modules['reply-item-margin'] : ''}`}>
                                        {item.replyModule && <TitleBar label={dict?.consult_reply_module_type?.[item.replyModule]} />}
                                        <div className={modules['card']} style={{ padding: '20px 0' }}>
                                            {
                                                item?.materialItemVOList && item?.materialItemVOList?.length > 0 && <div className={modules['form-list-item-title']}>
                                                    <TitleBar label={'物料清单'}></TitleBar>
                                                    {detailValue?.commercialToolVO?.consultType === 10 && Number(detailValue?.commercialToolVO?.status) === 90 && index === detailValue.replyVOList.length - 1 && <Button
                                                        style={{ marginBottom: 16 }}
                                                        type="primary"
                                                        loading={downLoading}
                                                        onClick={() => {
                                                            setDownLoading(true)
                                                            exportMaterialList({ consultId: detailValue?.commercialToolVO?.id }).then(res => {
                                                                downloadFileFromStream(
                                                                    res.data,
                                                                    `备品备件咨询物料导出明细-${detailValue?.itemInfoVO?.code}-${dayjs().format('YYYY-MM-DD-HHmm')}.xlsx`
                                                                )
                                                                setDownLoading(false)
                                                            })
                                                        }}
                                                    >导出物料清单</Button>}
                                                    <Table
                                                        rowKey={String(item.id)}
                                                        columns={replyDTOColumns(detailValue?.commercialToolVO?.consultType ? Number(detailValue?.commercialToolVO?.consultType) : undefined)}
                                                        dataSource={item.materialItemVOList}
                                                        pagination={false}
                                                        scroll={{ x: 1900 }}
                                                    />
                                                </div>
                                            }
                                            <Descriptions column={3} style={{ margin: '16px 0' }}>
                                                {DescripItem('答复内容', <>{item.replyContent}</>)}
                                            </Descriptions>
                                            <Descriptions column={3}>
                                                {DescripItem(
                                                    '附件',
                                                    <div>{item.file ? getShowByValue(item.file) : '--'}</div>
                                                )}
                                            </Descriptions>
                                        </div>

                                    </div>
                                })
                            }
                        </div>

                    </>
                }

                {
                    dataSource && dataSource?.length > 0 &&
                    <div className="mt-64">
                        <TitleBar label={'答复进度'}></TitleBar>
                        <Table
                            rowKey={'id'}
                            pagination={false}
                            columns={approvalTabColumns}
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
            </div>
        </DrawerView>
    )
}