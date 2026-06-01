import useLocation from '@/hooks/use-location'
import { Button, Form, message, Rate, Table } from '@shared/deps/antd';
import { useEffect, useState } from '@shared/deps/react'

import modules from './index.module.scss'
import TitleBar from '@/components/title-bar';
import ApplyInfo from './components/apply-info';
import { ProjectValue } from '../../consult-technology/product-selection/config';
import ProjectDetail from './components/project-detail';
import { dict } from '../config';
import Cards from './components/cards';
import Template from '@/components/template';
import reactBus from "@/utils/react-bus";
import { debounce, throttle } from '@shared/deps/lodash'
import { checkDispatchRuler, getOpptyProjectInfoDetail } from '@/api/consult/technical';
import { useSetState } from '@shared/deps/ahooks';
import ConfirmModal, { ConfirmProps } from '@shared/src/components/confirm-modal';
import ScrollBar from '@/components/scroll-bar';
import { consultCommercialToolDraft, consultCommercialToolSubmit, getEditConsultCommercialToolDetail } from '@/api/consult/commercial-tool';
import { TechnologyItemDTO } from '../interface';
// type: 'productSelection' | 'otherTechnologies'

export default function Index() {
    const { state } = useLocation()
    const [copyDisabled, setCopyDisabled] = useState(false)
    const [btnLoading, setBtnLoading] = useState(false)
    const [projectDetail, setProjectDetail] = useState<ProjectValue>()
    const [projectForm] = Form.useForm()
    const [cardForm] = Form.useForm();
    const [modalData, setModalData] = useSetState<ConfirmProps>({ visible: false, title: '', description: '' })

    const [editData, setEditData] = useState<{
        code: string
        applicationPerson?: string
        applicationTime?: string
        commercialToolItemDTOS?: TechnologyItemDTO[]
        applicationPersonPhone?: string
    } | null>()

    // 初始化
    const [isInitialized, setIsInitialized] = useState(false);

    useEffect(() => {
        if (state?.id) {
            getEditConsultCommercialToolDetail(state?.id).then(({ data }) => {
                // console.log(data)
                let editData = data
                // 修改后再提交
                if (editData?.commercialToolItemDTOS === null) {
                    editData.commercialToolItemDTOS = [{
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
                        setProjectDetail({ ...data, id: editData?.opptyProjectId, consultId: state?.id })
                        setIsInitialized(true)
                    })
                } else {
                    setIsInitialized(true)
                }
                if (data?.code && !state?.isReConsult) {
                    setCopyDisabled(true)
                }
            })
        } else {
            setIsInitialized(true)
        }
    }, [state])

    useEffect(() => {
        console.log(projectDetail, 'projectDetail')
    }, [projectDetail])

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
            }, {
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
        console.log(params?.consultInfo, 'params?.consultInfo')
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
            // item.consultMaterialList
            let consultMaterialList = []
            if (item?.consultMaterialList) {
                for (let listItem of item.consultMaterialList) {
                    let card = {
                        fileName: listItem.name,
                        fileUrl: listItem.src
                    }
                    consultMaterialList.push(card)
                }
            }

            let endItem = {
                file: file?.length > 0 ? JSON.stringify(file) : undefined,
                // categoryId: item?.category?.value,
                // 测试用categoryId，后续要去除
                categoryId: item?.category?.[item?.category?.length - 1],
                technologyRequirement: item?.technologyRequirement,
                commercialToolItemId: !state?.isReConsult ? item?.commercialToolItemId : undefined,

                isSpecifiedManufacturer: item?.isSpecifiedManufacturer,
                specifiedManufacturer: item?.specifiedManufacturer,

                // 备品备件字段
                consultMaterialList: consultMaterialList?.length > 0 ? JSON.stringify(consultMaterialList) : undefined,
                equipmentModel: item?.equipmentModel,
                referConsultTechnologyId: item?.referConsultTechnologyId,
                equipmentModelMaterialCode: item?.equipmentModelMaterialCode,
            }
            productChooseTypeItemDTOList.push(endItem)
            categoryIdList.push(endItem?.categoryId)
        }
        let endParams = {
            // 咨询单号（驳回后传）
            code: !state?.isReConsult ? editData?.code : undefined,
            // id(编辑时传)
            id: state?.id && !state?.isReConsult ? state?.id : undefined,
            // 项目id
            opptyProjectId: projectDetail?.id,
            // 咨询类型
            consultType: state?.type,
            // 工程详细说明
            engineeringDescription: paramss?.detailedEngineeringDescription,
            // 条目DTO列表
            itemDTOList: productChooseTypeItemDTOList,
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
                consultType: state?.type,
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
            console.log(endParams);
            await consultCommercialToolSubmit({...endParams, categoryIdList: undefined});

            reactBus.$emit('closeCurrentPage');
            setBtnLoading(false)
            message.success(state?.id ? '编辑成功' : '创建成功');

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
                // if (params?.consultInfo?.length > 0) {
                //     for (let i in params?.consultInfo) {
                //         // console.log(!params?.consultInfo?.[i]?.productRange);
                //         // console.log(i);

                //         if (!params?.consultInfo?.[i]?.productRange) {
                //             isSave = false
                //             cardForm.setFields([{ name: ['consultInfo', +i, 'productRange'], errors: ['请选择产品系列'] }])
                //         }
                //     }
                // }
                // 请求数据
                if (isSave) {

                    let endParams = await getEndParams(params, paramss)
                    // 草稿
                    consultCommercialToolDraft({ ...endParams, categoryIdList: undefined }).then(() => {
                        state?.id ? message.success('编辑成功') : message.success('创建成功')
                        setBtnLoading(false)
                        reactBus.$emit('closeCurrentPage')
                    }).finally(() => { setBtnLoading(false) })
                    setBtnLoading(false)
                } else {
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

    return (
        <div className={modules['index']}>
            <ScrollBar style={{ height: 'calc(100vh - 222px)' }}>
                <TitleBar label={'申请信息'}></TitleBar>
                <div style={{ padding: '0 16px' }}>
                    <ApplyInfo itemInfo={{
                        id: state?.id,
                        itemCode: editData?.commercialToolItemDTOS?.[0]?.code,
                        code: editData?.code,
                        applicationPerson: editData?.applicationPerson,
                        applicationPersonPhone: editData?.applicationPersonPhone,
                        applicationTime: editData?.applicationTime
                    }} />
                </div>
                <TitleBar label={'项目信息'} style={{ marginTop: '64px' }}></TitleBar>
                <ProjectDetail
                    id={state?.id}
                    isInitialized={isInitialized}
                    projectDetail={projectDetail}
                    setProjectDetail={setProjectDetail}
                    projectForm={projectForm}
                    dict={dict} />
                <TitleBar label={'咨询信息'} style={{ marginTop: '64px' }}></TitleBar>
                <Cards
                    cardForm={cardForm}
                    technologyItemDTOS={editData?.commercialToolItemDTOS}
                    type={state?.type ? String(state?.type) : ''}
                    projectId={projectDetail?.id}
                />
            </ScrollBar>

            <Template open>
                <div className={modules['btns']}>
                    <Button
                        ghost
                        type="primary"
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
            <ConfirmModal {...modalData} onCancel={() => setModalData({ visible: false })} />
        </div>
    )
}