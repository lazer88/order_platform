import TitleBar from "@/components/title-bar";
import { Button, Descriptions, Form, Input, Modal, PaginationProps, Table, message } from '@shared/deps/antd';
import { Columns, projectInfo, projectSchema, ProjectValue, searchSchema, tabColumns } from "./config";
import { useBoolean } from "@/hooks";
import FormRender, { FormInstance } from "@/components/form-render";
import { useEffect, useRef, useState } from '@shared/deps/react';
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks';
import modules from './index.module.scss'
import lodash from '@shared/deps/lodash';
import Cards from "./cards";
import ScrollBar from "@/components/scroll-bar";
import Template from '@/components/template'
import { checkDispatchRuler, draftSaveConsult, getConsult, getOpptyProjectInfoDetail, pageByUserId, saveConsult } from "@/api/consult/technical";
import ChooseModal from "@/components/choose-modal";
import { deliveryProjectChooseColumn, deliveryProjectSearchSchema } from '@/views/consult/consult-order/delivery/create/config'
import { ObjectMapStructure, getDictDetails } from "@/utils/dict.handler";
import { getUserProjectPageList } from "@/api/consult/order-fob";
import reactBus from "@/utils/react-bus";
import { useSelector } from "react-redux";
import { StoreState } from "@/store";
import dayjs from '@shared/deps/dayjs';
import noData from '@/assets/images/nodata.png'
import { ITechnologyItemDTOS } from "./interface";
import { debounce, throttle } from '@shared/deps/lodash'
import ConfirmModal, { ConfirmProps } from '@shared/src/components/confirm-modal'

interface Props {
    type: 'add' | 'edit' | 'see'
    id?: string | number
    isReConsult?: boolean
    isRejected?: boolean
}

type TabState = {
    loading: boolean
    data: Columns[]
    total: number
}

const dict = await getDictDetails(
    `oppty_project_type,oppty_project_status,oppty_participation_mode,consult_market_conditions,consult_fixed_or_variable_frequency,consult_product_type`,
    false,
    ObjectMapStructure
)

export default function Index(props: Props) {
    const { user } = useSelector((store: StoreState) => store.counter)
    const [open, modal] = useBoolean(false)
    const [projectForm] = Form.useForm()
    // 卡片form
    const [cardForm, setCardForm] = useState<any | null>(null)
    const [projectDetail, setProjectDetail] = useState<ProjectValue>()
    const handleChildEvent = (v: any) => {
        // console.log(v)
        setCardForm(v)
    }

    const [copyDisabled, setCopyDisabled] = useState(false)
    const [modalData, setModalData] = useSetState<ConfirmProps>({ visible: false, title: '', description: '' })

    const [editData, setEditData] = useState<{
        code: string
        applicationPerson?: string
        applicationTime?: string
        technologyItemDTOS?: ITechnologyItemDTOS[]
        applicationPersonPhone?: string
    } | null>()

    const [btnLoading, setBtnLoading] = useState(false)

    // 显示指派规则错误弹窗
    const showDispatchRuleError = (failMessage: string, failedCategoryPathNameList: string[]) => {
        const failList = failedCategoryPathNameList.map(series => ({
			series: series
		}))

		setModalData({
			visible: true,
			description: failMessage,
			title: '提交失败',
			warningMsg: '无法操作，请进行检查！',
			type: 'table',
			tableContent: <Table pagination={false} dataSource={failList} columns={[{
				width: 80,
				title: '序号',
				dataIndex: 'key',
				render: (_, record, index) => index + 1
			},{
				title: '产品系列',
				dataIndex: 'series'
			}]}></Table>,
			footer: [
				<Button type="primary" onClick={() => setModalData({ visible: false })}>
					确定
				</Button>
			]
		})
    };

    const getEndParams = async (params: any, paramss: any) => {
        let productChooseTypeItemDTOList = []
        let categoryIdList = []
        for (let item of params?.consultInfo) {
            let file = []
            // item.selfPickupFile
            if (item?.selfPickupFile) {
                for (let listItem of item.selfPickupFile) {
                    let card = {
                        fileName: listItem.name,
                        fileUrl: listItem.src
                    }
                    file.push(card)
                }
            }

            let endItem = {
                file: file?.length > 0 ? JSON.stringify(file) : undefined,
                categoryId: item?.category?.value,
                selectionRequirement: item?.stylingRequirements,
                technologyItemId: !props?.isReConsult ? item?.technologyItemId : undefined,
                // 产品机型，有选择传commodityId和model，直接输入只传model
                commodityId: item?.productType?.label ? item?.productType?.value : undefined,
                model: item?.productType?.label ? item?.productType?.label : item?.productType?.value,
                // 核价  
                consultPricingInfo: item.consultPricingInfo && item.consultPricingInfo?.includes(2) ? true : false
            }
            productChooseTypeItemDTOList.push(endItem)
            categoryIdList.push(endItem?.categoryId)
        }
        let endParams = {
            // 咨询单号（驳回后传）
            code: !props?.isReConsult ? editData?.code : undefined,
            // id(编辑时传)
            id: props?.id && !props?.isReConsult ? props?.id : undefined,
            // 项目id
            opptyProjectId: projectDetail?.id,
            // 咨询类型
            consultType: 1,
            // 工程详细说明
            engineeringDescription: paramss?.detailedEngineeringDescription,
            // 条目DTO列表
            productChooseTypeItemDTOList: productChooseTypeItemDTOList,
            // 项目的对口业务科室id
            correspondingBusinessDept: projectDetail?.correspondingBusinessDept,
            // 类目idList
            categoryIdList
        }
        // console.log(endParams);
        return endParams
    }

    // 处理正式提交
    const handleSubmit = async () => {
        if (!projectDetail?.id) {
            message.error('请选择项目');
            setBtnLoading(false)
            return;
        }

        // 提交数据
        try {
            // 验证表单
            const paramss = await projectForm.validateFields()
            const params = await cardForm.validateFields()

            const endParams = await getEndParams(
                params,
                paramss
            );

            // 检查指派规则
            const { data } = await checkDispatchRuler({
                categoryIdList: endParams.categoryIdList,
                consultType: 1,
                projectId: projectDetail.id,
                projectParticipationMode: projectDetail.participationMode
            });

            if (!data) {
				message.error('指派规则校验服务异常，请稍后重试')
				setBtnLoading(false)
            }

            const { checkResult, failMessage, failedCategoryPathNameList } = data;

            if (!checkResult) {
                showDispatchRuleError(failMessage, failedCategoryPathNameList);
                setBtnLoading(false)
                return;
            }
            await saveConsult(endParams);
            message.success(props?.id ? '编辑成功' : '创建成功');
            reactBus.$emit('closeCurrentPage');
            setBtnLoading(false)
        } catch (error) {
            setBtnLoading(false)
            throw new Error('提交失败');
        }
    };

    const onSubmitData = async (type: string) => {
        setBtnLoading(true)
        try {
            if (type === 'draft') {
                let isSave = true
                let params = cardForm?.getFieldsValue()
                let paramss = projectForm.getFieldsValue()
                if (params?.consultInfo?.length > 0) {
                    for (let i in params?.consultInfo) {
                        // console.log(!params?.consultInfo?.[i]?.productRange);
                        // console.log(i);

                        if (!params?.consultInfo?.[i]?.productRange) {
                            isSave = false
                            cardForm.setFields([{ name: ['consultInfo', +i, 'productRange'], errors: ['请选择产品系列'] }])
                        }
                    }
                }
                // 请求数据
                if (isSave) {

                    let endParams = await getEndParams(params, paramss)
                    // 草稿
                    draftSaveConsult(endParams).then(() => {
                        props?.id ? message.success('编辑成功') : message.success('创建成功')
                        setBtnLoading(false)
                        reactBus.$emit('closeCurrentPage')
                    }).finally(() => { setBtnLoading(false) })
                }else{
                    setBtnLoading(false)
                }

            } else {
                handleSubmit()
            }


        } catch (e) {
            console.log(e);
            setBtnLoading(false)
        }
    }
    const handleSelectModalGoods = useMemoizedFn(values => {
        getOpptyProjectInfoDetail({ id: values?.id }).then(({ data }) => {
            setProjectDetail({ ...data, id: values?.id })
        })
    })

    const openModal = () => {
        modal.on()
    }

    useEffect(() => {
        if (props.id) {
            getConsult(props?.id).then(({ data }) => {
                // console.log(data)
                let editData = data
                // 修改后再提交
                if (editData?.technologyItemDTOS === null) {
                    editData.technologyItemDTOS = [{
                        categoryId: editData?.categoryId,
                        commodityId: editData?.commodityId,
                        model: editData?.model,
                        file: editData?.file,
                        selectionRequirement: editData?.selectionRequirement,
                    }]
                }
                setEditData(editData)
                projectForm.setFieldValue('detailedEngineeringDescription', data?.engineeringDescription)
                if (editData?.opptyProjectId) {
                    // setProjectDetail
                    getOpptyProjectInfoDetail({ id: data?.opptyProjectId }).then(({ data }) => {
                        setProjectDetail({ ...data, id: editData?.opptyProjectId })
                    })
                } else {
                    modal.on()
                }
                if(data?.code && !props?.isReConsult){
                    setCopyDisabled(true)
                }
            })
        } else {
            modal.on()
        }
    }, [props.id])

    return (
        <div className={modules['index']}>
            <ScrollBar style={{ height: 'calc(100vh - 222px)' }}>
                <TitleBar label={'申请信息'}></TitleBar>
                <div style={{ padding: '0 16px' }}>
                    <Descriptions column={3} colon={false}>
                        <Descriptions.Item
                            styles={{
                                label: {
                                    color: '#9D9D9D',
                                    justifyContent: 'right',
                                    width: 130,
                                    fontWeight: 'bold'
                                }
                            }}
                            label='咨询单号:'
                        >
                            {
                                editData?.code ? editData?.code
                                    : '--'
                            }
                        </Descriptions.Item>
                        <Descriptions.Item
                            styles={{
                                label: {
                                    color: '#9D9D9D',
                                    justifyContent: 'right',
                                    width: 130,
                                    fontWeight: 'bold'
                                }
                            }}
                            label='咨询子单号:'
                        >
                            {
                                editData?.technologyItemDTOS?.[0]?.code ? editData?.technologyItemDTOS?.[0]?.code
                                    : '--'
                            }
                        </Descriptions.Item>
                        
                        <Descriptions.Item
                            styles={{
                                label: {
                                    color: '#9D9D9D',
                                    justifyContent: 'right',
                                    width: 130,
                                    fontWeight: 'bold'
                                }
                            }}
                            label='申请人:'
                        >
                            {props.id ? editData?.applicationPerson ?? '--' : user?.nickname}
                        </Descriptions.Item>
                        <Descriptions.Item
                            styles={{
                                label: {
                                    color: '#9D9D9D',
                                    justifyContent: 'right',
                                    width: 130,
                                    fontWeight: 'bold'
                                }
                            }}
                            label='申请人联系电话:'
                        >
                            {props.id ? editData?.applicationPersonPhone ?? '--' : user?.mobile}
                        </Descriptions.Item>
                        <Descriptions.Item
                            styles={{
                                label: {
                                    color: '#9D9D9D',
                                    justifyContent: 'right',
                                    width: 130,
                                    fontWeight: 'bold'
                                }
                            }}
                            label='申请时间:'
                        >
                            {props.id ? dayjs(editData?.applicationTime).format('YYYY-MM-DD HH:mm:ss') ?? '--' : dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')}
                        </Descriptions.Item>
                    </Descriptions>
                </div>

                <TitleBar label={'项目信息'} style={{ marginTop: '64px' }}></TitleBar>
                <div>
                    {
                        projectDetail?.id ?
                            <div style={{ padding: '0 16px' }}>
                                {projectInfo(projectDetail, dict, openModal)}
                                <Descriptions column={1} colon={false} style={{ marginTop: '16px' }}>
                                    <Descriptions.Item
                                        styles={{
                                            label: {
                                                color: '#9D9D9D',
                                                justifyContent: 'right',
                                                width: 130
                                            }
                                        }}
                                        label={<span style={{ color: '#333333' }}><span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>工程详细说明</span>}
                                    >
                                        <div style={{ width: '100%' }}>
                                            <Form form={projectForm} name="project-detail">
                                                <Form.Item
                                                    name={'detailedEngineeringDescription'}
                                                    rules={[
                                                        {
                                                            required: true,
                                                            max: 1000,
                                                            message: '清填写工程详细说明'
                                                        }
                                                    ]}
                                                >
                                                    <Input.TextArea rows={4} placeholder="请填写项目重要性，和把握性分析" maxLength={1000}></Input.TextArea>
                                                </Form.Item>
                                            </Form>
                                        </div>
                                    </Descriptions.Item>
                                </Descriptions>
                            </div> :
                            <div className={modules.noData}>
                                <div>
                                    <img src={noData} style={{ height: '144px' }} />
                                </div>
                                <div style={{ fontSize: 14, color: '#666666', margin: '24px 0' }}>请先选择对应的项目进行编辑</div>
                                <Button type="primary" onClick={() => openModal()}>选择项目</Button>
                            </div>
                    }

                </div>
                <TitleBar label={'咨询信息'} style={{ marginTop: '64px' }}></TitleBar>
                <Cards
                    projectForm={projectForm}
                    projectId={projectDetail?.id}
                    onSubmitData={handleChildEvent}
                    technologyItemDTOS={editData?.technologyItemDTOS}
                    consultTechnologyId={props?.id}
                    isReConsult={props?.isReConsult}
                    isRejected={props?.isRejected}></Cards>
            </ScrollBar>
            <Template open>
                <div className={modules['btns']}>
                    <Button
                        onClick={() => {
                            reactBus.$emit('closeCurrentPage')
                        }}
                    >
                        取消
                    </Button>
                    {!copyDisabled && <Button loading={btnLoading} onClick={debounce(() => onSubmitData('draft'), 500)} ghost type="primary">存草稿</Button>}
                    <Button loading={btnLoading} onClick={debounce(() => onSubmitData('new'), 500)} type="primary">提交</Button>
                </div>
            </Template>
            <ChooseModal
                searchObj={{
                    // 自己负责的项目数据，且项目状态 !=【草稿|审批中|已驳回|已关闭|已丢标】
                    // 260509，增加【已流标|已丢单】
                    listTypeList: [1, 2],
                    excludeProjectStatusList: [92, 131, 22, 23, 1, 132, 88],
                    userId: user?.id
                }}
                keyName="id"
                visible={open}
                onClose={() => modal.off()}
                onSubmit={handleSelectModalGoods}
                title="选择项目"
                type="radio"
                showReset
                schemaList={deliveryProjectSearchSchema}
                columns={deliveryProjectChooseColumn(dict)}
                getList={getUserProjectPageList}
                cancelButtonProps={{
                    type: 'primary',
                    ghost: true
                }}
            />
            <ConfirmModal {...modalData} onCancel={() => setModalData({ visible: false })} />
        </div>
    )
}