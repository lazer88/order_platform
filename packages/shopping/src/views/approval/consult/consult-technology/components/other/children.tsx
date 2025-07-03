import { useEffect, useContext, useState, useRef } from '@shared/deps/react'
import TitleBar from "@/components/title-bar"
import modules from './index.module.scss'
import useCategoryOptions, { answerColumns, consultColumns, findLastLevel, IOpptyPermissionKeyRes, opptyColumns, productColumns, replySchema } from './config'
import { ObjectMapStructure } from "@/utils/dict.handler"
import  { SetState } from '@shared/deps/ahooks'
import dayjs from '@shared/deps/dayjs'
import { useBoolean } from '@/hooks'
import type { FCP as AFCP } from '@/components/approval'
import { Button, Space, message } from '@shared/deps/antd'
import { viewTechnologicalConsult, getOpptyInfoById, getProjectInfoByParam, consultApprove, getDetailConsult, technologyApprovalCompleteTask } from '@/api/consult/technical'
import FormRender, { FormInstance } from '@/components/form-render'
import { queryTaskFormFieldPermission } from '@/api/finance/price-apply'
import { AContext } from '../approval'
import { MyDrawerProps, TShowType } from '.'
import { getDictInfo } from '@/utils'
import { FormDatas } from '@/views/order-center/order/approve/const'

const dict = await getDictInfo(
    'oppty_project_type,oppty_project_status,oppty_participation_mode',
    false,
    ObjectMapStructure
)
interface PContextProps extends AFCP {
    onUpdateConfig?: SetState<Partial<PContextProps>>
    otherDrawer: MyDrawerProps
    setOtherDrawer: any
    state: TShowType
    getPageList: Function
}

export default function index(props: Partial<PContextProps>) {
    const { onUpdateConfig, state, setOtherDrawer, getPageList } = props
    const replyForm = useRef<FormInstance>(null)
    const { showType } = state ?? {}
    const { toggle, onAsyncInit, onParamsHandler, onCancel, onSetApprovalState } = useContext(AContext)
    const [isOpp, setIsOpp] = useBoolean(true)
    const [baseData, setBaseData] = useState<any>({})
    const [opptyData, setOpptyData] = useState<any>({})
    const [cateOptions] = useCategoryOptions()
    const [loading, setLoading] = useBoolean(false)
    const [submitLoading, setSubmitLoading] = useBoolean(false)
    const [permissionKey, setPermissionKey] = useState<IOpptyPermissionKeyRes>({
        invisibleFieldTags: [],
        uneditableFieldTags: []
    }) //列表字段不可查看和不可编辑权限

    useEffect(() => {
        if (!cateOptions) return
        state?.id && onGetDetail(state?.id)
    }, [state, cateOptions])
    useEffect(() => {
        if (state?.processInstanceId) {
            toggle?.()
            onAsyncInit?.()
                .then(res => {
                    queryTaskFormFieldPermission({
                        processInstanceId: state?.processInstanceId,
                        taskKey: res?.taskKey
                    }).then(({ data }) => {
                        setPermissionKey(data)
                    })
                })
                .finally(toggle)
        }
    }, [state?.processInstanceId])

    const onGetDetail = async (id: number) => {
        try {
            let res: any = await getDetailConsult(id)
            setBaseData({ 
                ...res.data, 
                // ...res.data.consultTechnology, 
                ...res?.data?.technologyItemDTOS, 
                technologyItem: res?.data?.technologyItemDTOS,
                categoryName: findLastLevel(cateOptions as any, res?.data?.categoryId)?.name,
                code: res.data?.code
            })
            console.log({ 
                ...res.data, 
                // ...res.data.consultTechnology, 
                // ...res?.data?.technologyItemDTOS, 
                technologyItem: res?.data?.technologyItemDTOS,
                categoryName: findLastLevel(cateOptions as any, res?.data?.categoryId)?.name,
                code: res.data?.code
            });
            replyForm.current?.setValues({
                replyContent: res?.data?.technologyReply?.replyContent,
                file: res?.data?.technologyReply?.file && JSON.parse(res?.data?.technologyReply?.file).map((u: any) => ({
                    name: u.fileName,
                    src: u.fileUrl
                })),
            })
            if (res?.data?.opptyProjectId) {
                let res2: any = await getProjectInfoByParam({ id: res?.data?.opptyProjectId })
                setOpptyData(res2.data)
                setIsOpp.off()
                return
            }
            if (res?.data?.opptyId) {
                let res3: any = await getOpptyInfoById(res?.data?.opptyId)
                setOpptyData(res3.data)
                setIsOpp.on()
            }
            
            
        } catch (error) {
            console.log(error)
        }

    }
    const handleSubmit = async () => {
        setSubmitLoading.on()
        onParamsHandler?.().then(async params => {
            const { actionType } = params
            let replyRes: any = {}
            // 1 通过 2驳回 不传回复内容
            if (actionType == 1) {
                replyRes = await replyForm?.current?.validateFields() // 回复内容
            }
            const technologyReplyDTO = {
                file: JSON.stringify(
                    replyRes?.file?.map((v: { name: any; src: any }) => ({
                        fileName: v.name,
                        fileUrl: v.src
                    }))
                ),
                replyContent: replyRes?.replyContent
            }
            let obj: any = {
                ...params,
                id: state?.id,
                actTaskHandleDTO: {
                    ...params
                },
                ...(params.actionType == 1 ? { technologyReplyDTO } : {})
            }
            onSetApprovalState?.({ submit: true })
            technologyApprovalCompleteTask(obj)
                .then(() => {
                    message.success('审批成功')
                    setOtherDrawer && setOtherDrawer({ open: false })
                    getPageList && getPageList()
                })
                .catch(() => {
                    onSetApprovalState?.({ submit: false })
                    setSubmitLoading.off()

                })
        }).finally(() => {
            setSubmitLoading.off()
        })
    }
    useEffect(() => {
        if (onUpdateConfig && setOtherDrawer) {
            if (showType == 'receive') {
                onUpdateConfig({
                    footer: (
                        <Space className={modules['flex-end']}>
                            <Button type="primary" ghost onClick={() => setOtherDrawer({ open: false })}>
                                取消
                            </Button>
                            {/* <Button type="primary" loading={loading} onClick={handleReceive}>
                                接单
                            </Button> */}
                        </Space>
                    ),
                    okButtonProps: void 0,
                    cancelButtonProps: void 0
                })
            } else if (showType == 'approve') {
                onUpdateConfig({
                    footer: (
                        <Space className={modules['flex-end']}>
                            <Button type="primary" ghost onClick={() => setOtherDrawer({ open: false })}>
                                取消
                            </Button>
                            <Button type="primary" loading={submitLoading} onClick={handleSubmit}>
                                提交
                            </Button>
                        </Space>
                    ),
                    okButtonProps: void 0,
                    cancelButtonProps: void 0
                })
            }
        }
    }, [onUpdateConfig, setOtherDrawer])

    return (
        <>
            <div className={modules['other']}>
                <div className={modules['right']}>
                    <div style={{ marginLeft: '32px', borderBottom: '1px solid #ecebf0' }}>
                        <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '8px' }}>咨询单号：{baseData?.code ?? '--'}</div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <div style={{ color: '#666666' }}>
                                <div style={{ marginBottom: '16px' }}>申请人</div>
                                <div>{(baseData?.applicant || baseData?.applicationPerson) ?? '--'}</div>
                            </div>
                            <div style={{ borderLeft: '1px solid #ecebf0', width: '1px', height: '40px', margin: '0 24px' }}></div>
                            <div style={{ color: '#666666' }}>
                                <div style={{ marginBottom: '16px' }}>申请时间</div>
                                <div>{baseData?.applicationTime ? dayjs(baseData?.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</div>
                            </div>
                        </div>
                    </div>
                    <TitleBar label={'商机/项目信息'}></TitleBar>
                    <FormDatas columns={opptyColumns(dict, isOpp)} datas={{ ...opptyData, ...baseData }} />
                    <TitleBar label={'咨询信息'}></TitleBar>
                    <div className={modules['card']}>
                        <TitleBar label={'产品信息'}></TitleBar>
                        <FormDatas columns={productColumns()} datas={baseData?.technologyItem?.[0]} />
                        {baseData?.technologyItem &&
                            <> <TitleBar label={'咨询内容'}></TitleBar>
                                <FormDatas columns={consultColumns()} datas={baseData?.technologyItem?.[0]} />
                            </>
                        }
                        {/* {showType == 'approve' &&
                            <>
                                <TitleBar label={'答复内容'}></TitleBar>
                                <FormRender
                                    ref={replyForm}
                                    schema={replySchema(permissionKey)}
                                ></FormRender>
                            </>
                        }
                        {showType !== 'approve' && baseData.technologyReply &&
                            <>
                                <TitleBar label={'答复内容'}></TitleBar>
                                <FormDatas columns={answerColumns(permissionKey)} datas={baseData.technologyReply} />
                            </>
                        } */}
                        {/* <TitleBar label={'答复进度'}></TitleBar>
							<AnswerTable processKey={consultData?.processKey} businessId={consultData?.id}></AnswerTable> */}
                    </div>
                </div>
            </div>
            {/* <ResultModal {...resultModalConfig} onOk={() => setResultModalConfig({ open: false })}></ResultModal> */}
        </>
    )
}