import DrawerView from '@/components/drawer-view'
import TitleBar from '@/components/title-bar'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import modules from './index.module.scss'
import { answerColumns, consultColumns, productColumns } from './config'
import { ObjectMapStructure, getDictDetails } from '@/utils/dict.handler'
// import { FormDetail } from '@/views/order-center/order/detail/components/common'
import { FormDetail } from "@shared/src/views/consult-technology/product-selection/components/form-detail"
import dayjs from '@shared/deps/dayjs'
import { getOpptyData, getOpptyProjectData, opptyColumns } from '../const'
import { useBoolean } from '@/hooks'
import { getConsultListPage, getDetailConsult, getHistoryListPage, getOpptyProjectInfoDetail, getReplyList, singleEvaluation } from '@/api/consult/technical'
import AnswerTable from './answer-table'
// import { findLastLevel } from '@/views/consult/consult-order/delivery/create/util'
import useCategoryOptions from '@/views/consult/consult-order/delivery/order-delivery/hooks'
import Template from '@/components/template'
import { Button, message, Table } from '@shared/deps/antd'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { approvalColumns } from '../../product-selection/see/config'
import { getTaskListPage } from '@/api/approval'
import { SetState } from '@shared/deps/ahooks'
import { IOtherDrawer } from '../../product-selection/interface'
import { IOpptyData, IOtherBaseData, IReplyList, ITodoTasks } from '../interface'
import FormRender, { FormInstance } from '@/components/form-render'
// import { rateReadOnly, rateSchema, rateText } from '../../components/rate-modal/config'
import { rateReadOnly, rateSchema, rateText, textAreaOnly } from '@shared/src/views/consult-technology/product-selection/components/rate-config/config'
import { showEvaluationDom } from '@shared/src/views/consult-technology/config'

// const dict = await getDictDetails(
//     'oppty_project_type,oppty_project_status,oppty_participation_mode,consult_action_type,consult_order_delivery_root_org_whitelist_config',
//     false,
//     ObjectMapStructure
// )

type IProps = {
    otherDrawer: IOtherDrawer
    setOtherDrawer: SetState<IOtherDrawer>
    dict: any
    onReset?: () => void 
}
export default function index(props: IProps) {
    const { otherDrawer, setOtherDrawer, dict, onReset } = props
    const [isOpp, setIsOpp] = useBoolean(true)
    const { user } = useSelector((store: StoreState) => store.counter)
    const [baseData, setBaseData] = useState<IOtherBaseData>()
    const [opptyData, setOpptyData] = useState<IOpptyData>()
    const [dataSource, setDataSource] = useState<IReplyList[]>([])
    const [approvalList, setApprovalList] = useState<ITodoTasks[]>([])
    // const [cateOptions] = useCategoryOptions()

    const form = useRef<FormInstance>(null)
    const [isSave, setIsSave] = useState<boolean>(false)

    useEffect(() => {
        otherDrawer.open && onGetDetail(otherDrawer?.id)
    }, [otherDrawer.open])
    const onGetDetail = (id: number) => {
        getDetailConsult(id).then(({ data }) => {
            // setBaseData({ ...data, ...data.technologyReplyDTO, categoryName: findLastLevel(cateOptions as any, data?.categoryId)?.name })
            getReplyList({ consultTechnologyId: id }).then(({ data }) => {
                // console.log(data);
                let list = data.map((item: { action: string | undefined; actionType: string | number; }) => {
                    item.action = dict?.consult_action_type?.[item.actionType]
                    return item
                })
                setDataSource(list)
            })
            const technologyItemDTOS = data?.technologyItemDTOS?.[0]
            setBaseData({
                ...data,
                ...data.technologyReply,
                categoryName: technologyItemDTOS.categoryName,
                model: technologyItemDTOS.model,
                technologyFile: technologyItemDTOS.technologyFile,
                technologyRequirement: technologyItemDTOS.technologyRequirement,
                itemCode: technologyItemDTOS.code,
                replyTimeliness: technologyItemDTOS.replyTimeliness,
                technicianAttitude: technologyItemDTOS.technicianAttitude,
                meetProjectRequirement: technologyItemDTOS.meetProjectRequirement,
                unsatisfiedReason: technologyItemDTOS.unsatisfiedReason,
                consultTechnologyId: id,
                evaluationStatus: technologyItemDTOS.evaluationStatus
            })

            const { opptyId, opptyProjectId } = data
            if (opptyProjectId) {
                getOpptyProjectData(opptyProjectId, setOpptyData)
                setIsOpp.off()
                return
            }
            if (opptyId) {
                getOpptyData(opptyId, setOpptyData)
                setIsOpp.on()
            }

        })
    }

    const showApprovalTable = useMemo(() => {
        // 在待接单，以及后面的状态，可以查看 内部审批记录+总部接单流程的审批记录
        // if(otherDrawer?.status && [31,192].includes(otherDrawer?.status)){
        //     return false
        // }
        if (!otherDrawer?.processInstanceId && !otherDrawer?.innerProcessInstanceId && !otherDrawer?.processInstanceIdList?.length) {
            return false
        }else{
            return true
        }
        // if (!otherDrawer?.processInstanceId) {
        //     return false
        // }
        // const rootOrgId = user.rootOrgId || ''
        // return dict?.consult_technology_root_org_whitelist_config[rootOrgId] !== undefined
    }, [otherDrawer, dict])

    const whiteTrue = useMemo(() => {
        const rootOrgId = user.rootOrgId || ''
        return dict?.consult_technology_root_org_whitelist_config?.[rootOrgId] !== undefined
    }, [user, dict])

    useEffect(() => {
        if (showApprovalTable) {
            // getTaskListPage({ processInstanceId: otherDrawer?.processInstanceId }).then(({ data }) => {
            // 	setApprovalList(data)
            // })
            // console.log(otherDrawer?.processInstanceIdList);

            // otherDrawer?.processInstanceIdList && getHistoryListPage(otherDrawer?.processInstanceIdList).then(({ data }) => {
            //     setApprovalList(data)
            // })
            getConsultListPage({
                processKeyList: [
                    'consult_technology_inner', ...whiteTrue ? ['consult_technology'] : []
                ],
                businessId: otherDrawer?.id
            }).then(({ data }) => {
                setApprovalList(data)
            })
        }
    }, [showApprovalTable, otherDrawer, whiteTrue])

    const evaluationDom = useMemo(() => {
        // 有评价按钮，或者已评价
        const isShow = otherDrawer?.isShowEvaluation || baseData?.evaluationStatus === 2
        if (baseData?.evaluationStatus === 2) {

            setTimeout(() => {
                form?.current?.setValues({
                    replyTimeliness: baseData?.replyTimeliness,
                    technicianAttitude: baseData?.technicianAttitude,
                    meetProjectRequirement: baseData?.meetProjectRequirement,
                    unsatisfiedReason: baseData?.unsatisfiedReason,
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
                                {(baseData?.evaluationStatus !== 2 && !isSave) && <Button
                                    type="link"
                                    onClick={async() => {
                                        const submitValue = await form?.current?.validateFields()
                                        const params = {
                                            ...submitValue,
                                            consultTechnologyId: baseData?.consultTechnologyId,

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
                        readOnly={baseData?.evaluationStatus === 2 || isSave}
                        ref={form}
                        schema={rateSchema(true)}
                        widgets={{ rateReadOnly, rateText, textAreaOnly }}
                    ></FormRender>
                </div>
            }
        </>
    }, [baseData, isSave])

    return (
        <DrawerView
            width={1232}
            open={otherDrawer.open}
            title={'查看'}
            onClose={() => setOtherDrawer({ open: false })}
        >
            <div>
                <div className={modules['right']}>
                    <div style={{ marginLeft: '12px', paddingBottom: '16px', marginBottom: '16px', borderBottom: '1px solid #ecebf0' }}>
                        <div style={{ display: 'flex'}}>
                            <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px', marginRight: '30px' }}>咨询子单号：{baseData?.itemCode ?? '--'}</div>
                            <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px' }}>咨询单号：{baseData?.code ?? '--'}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <div style={{ color: '#666666' }}>
                                <div style={{ marginBottom: '16px' }}>申请人</div>
                                <div>{baseData?.applicationPerson ?? '--'}</div>
                            </div>
                            <div style={{ borderLeft: '1px solid #ecebf0', width: '1px', height: '40px', margin: '0 24px' }}></div>
                            <div style={{ color: '#666666' }}>
                                <div style={{ marginBottom: '16px' }}>申请人联系电话</div>
                                <div>{baseData?.applicationPersonPhone ?? '--'}</div>
                            </div>
                            <div style={{ borderLeft: '1px solid #ecebf0', width: '1px', height: '40px', margin: '0 24px' }}></div>
                            <div style={{ color: '#666666' }}>
                                <div style={{ marginBottom: '16px' }}>申请时间</div>
                                <div>{baseData?.applicationTime ? dayjs(baseData?.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</div>
                            </div>
                        </div>
                    </div>
                </div>

                <TitleBar label={'商机/项目信息'}></TitleBar >
                <div style={{ margin: '0 10px' }}>
                    <FormDetail labelStyle={{ fontWeight: 'bold' }} columns={opptyColumns(dict, isOpp)} datas={{ ...opptyData, ...baseData }} />
                </div>
                <div>
                    <TitleBar label={'咨询信息'} className="mt-64"></TitleBar>
                    <div className={modules['card']}>
                        <TitleBar label={'产品信息'}></TitleBar>
                        <FormDetail labelStyle={{ fontWeight: 'bold' }} columns={productColumns()} datas={baseData} />
                        <TitleBar label={'咨询内容'} style={{ marginTop: 40 }}></TitleBar>
                        <FormDetail labelStyle={{ fontWeight: 'bold' }} columns={consultColumns()} datas={baseData} />
                        {/* 216 217也为完结状态 */}
                        {
                            baseData && (baseData?.replyContent || baseData?.file) && (otherDrawer?.status === 90 || otherDrawer?.status === 216 || otherDrawer?.status === 217) &&
                            <div className="mt-64">
                                <TitleBar label={'商经部最终答复销售公司'}></TitleBar>
                                <FormDetail labelStyle={{ fontWeight: 'bold' }} columns={answerColumns()} datas={baseData} />
                            </div>
                        }
                    </div>

                    {showEvaluationDom && evaluationDom}

                    {
                        dataSource?.length > 0 && <div className="mt-64">
                            <TitleBar label={'答复进度'}></TitleBar>
                            <AnswerTable tableData={dataSource}></AnswerTable>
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
            </div>
        </DrawerView >
    )
}

