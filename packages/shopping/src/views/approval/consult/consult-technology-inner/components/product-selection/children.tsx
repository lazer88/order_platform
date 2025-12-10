import TitleBar from "@/components/title-bar"
import { Button, Descriptions, Form, Space, message } from '@shared/deps/antd'
import { DescripItem, IOpptyPermissionKeyRes, consultFormConfig, dict, getShowByValue, pricingColumns, productModelColumns, projectInfo, searchTreeById } from "@shared/src/views/consult-technology/product-selection/config"
import { useContext, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
// import { AContext } from '../approval'
// import { queryTaskFormFieldPermission } from "@/api/order-management/order/approve"
import modules from './index.module.scss'
import { getCommodityCategoryTree, getDetailConsult, getOpptyProjectInfoDetail, technologyApprovalCompleteTaskInner, viewTechnologicalConsult } from "@/api/consult/technical"
import dayjs from '@shared/deps/dayjs'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { IConsultTechnology, IProjectDetail, ISeriesTree, ITechnologyItem, ITechnologyReply, ITechnologyReplyPricingDTOS, PContextProps } from "@shared/src/views/consult-technology/product-selection/interface"
import { SetState } from '@shared/deps/ahooks'
import { AContext } from "../../../consult-technology/components/approval"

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
    const { toggle, onAsyncInit, onParamsHandler, onCancel, onSetApprovalState } = useContext(AContext)
    const [projectDetail, setProjectDetail] = useState<IProjectDetail>()
    const [seriesName, setSeriesName] = useState('')
    // const { state } = useLocation()
    const [consultTechnology, setConsultTechnology] = useState<IConsultTechnology>()
    const [technologyItem, setTechnologyItem] = useState<ITechnologyItem>()
    const [taskKey, setTaskKey] = useState('')
    const [seriesTree, setSeriesTree] = useState<ISeriesTree>()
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
                        // setSeriesName(data?.technologyItem?.categoryName ? data?.technologyItem?.categoryName : searchTreeById({ id: 1, children: res.data}, data?.technologyItem?.categoryId)?.name)
                        setSeriesName(data?.technologyItemDTOS?.[0]?.categoryName ? data?.technologyItemDTOS?.[0]?.categoryName : searchTreeById({ id: 1, children: res.data }, data?.technologyItemDTOS?.[0]?.categoryId)?.name)
                        
                    })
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
            technologyApprovalCompleteTaskInner(endParams).then(({ data }) => {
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
                    footer: (
                        <Space className={modules['flex-end']}>
                            <Button type="primary" onClick={() => props?.setProjectOpen({ open: false, id: undefined })}>
                                关闭
                            </Button>
                        </Space>
                    ),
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
    return (
        <div className={modules['right']}>
            <div style={{ marginLeft: '12px', paddingBottom: '16px', marginBottom: '16px', borderBottom: '1px solid #ecebf0' }}>
                <div style={{ display: 'flex' }}>
                    <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px', marginRight: '30px' }}>咨询子单号：{technologyItem?.code ?? '--' }</div>
                    <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px' }}>咨询单号：{consultTechnology?.code}</div>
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

