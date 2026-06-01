import FormRender, { FormInstance } from "@/components/form-render"
import { useEffect, useRef, useState } from "@shared/deps/react"
import { Button, Space, Typography } from "@shared/deps/antd"
import ReactBus from '@/utils/react-bus'
import { optionView, schema } from '@shared/src/views/consult-hvac/config'
import { deliveryProjectChooseColumn, deliveryProjectSearchSchema } from "../../consult-order/delivery/create/config"
import { getUserProjectPageList } from "@/api/consult/order-fob"
import { useSelector } from "react-redux"
import { StoreState } from "@/store";
import ChooseModal from "@/components/choose-modal"
import { getDictDetails, ObjectMapStructure } from "@/utils/dict.handler"
import { useBoolean } from "@/hooks"
import { useMemoizedFn } from "@shared/deps/ahooks"
import { getConstultUserDetail, getOpptyProjectInfoDetail } from "@/api/consult/technical"
import { getHvacDetail, saveHvac, submitHvac } from "@/api/consult/hvac"
import dayjs from "dayjs"
import { message } from "antd/lib"
const dict = await getDictDetails(
    `oppty_project_type,oppty_project_status,oppty_participation_mode,consult_product_type`,
    false,
    ObjectMapStructure
)
export default ({ id, status }: { id: number; status: number }) => {
    const { user } = useSelector((store: StoreState) => store.counter)
    const formRef = useRef<FormInstance>(null)
    const [state, setState] = useState<any>()
    const [open, modal] = useBoolean(false)
    const [submitLoading, setSubmitLoading] = useState(false)
    const handleSelectModalGoods = useMemoizedFn(values => {
        getOpptyProjectInfoDetail({ id: values?.id }).then(({ data }) => {
            formRef.current?.setValues({ ...data, opptyProjectId: values?.id })
        })
    })

    const getDetail =() => new Promise((resolve, reject) => {
        if (id) {
            getHvacDetail(id).then(res => {
                const data = res.data
                getOpptyProjectInfoDetail({ id: data?.opptyProjectId }).then(({ data: projectData }) => {
                    resolve({
                        ...data,
                        ...projectData,
                        code: status == 90 ? undefined: data.code,
                        cardConsultInfoDTOList: {
                            ...data.consultHvacDesignItemVOList[0],
                            projectAttachment: data.consultHvacDesignItemVOList[0]?.projectAttachment ? JSON.parse(data.consultHvacDesignItemVOList[0].projectAttachment) : undefined
                        },
                        applicationTime:status == 90 ? dayjs().format('YYYY-MM-DD HH:mm:ss'): dayjs(data.applicationTime).format('YYYY-MM-DD HH:mm:ss'),
                        projectCode: projectData.projectCode
                    })
                })
            })
        } else {
            resolve({})
        }
    })
    useEffect(() => {
        if (!id) {
            modal.on()
        }
        getDetail().then((res: any) => {
            if (![21, 23].includes(status) || !status) {
                getConstultUserDetail(user?.id ?? 0).then(({ data }) => {
                    setState({
                        ...res,
                        applicationPerson: user?.nickname,
                        applicationPersonPhone: data?.mobile,
                    })
                })
            } else {
                setState(res)
            }
        })
    }, [])
    useEffect(() => {
        formRef.current?.setValues(state)
    }, [state])
    const projectChoose = (props: any) => {
        const { value, onChange } = props;
        return (
            <Space>
                <div>{value}</div>
                <Typography.Link onClick={() => modal.on()}>请选择项目</Typography.Link>
            </Space>)
    }
    
    const onStash = () => {
        const values = formRef.current?.getValues()
        const formatData = {
            cardConsultInfoDTOList: [
                {
                    designType: values.cardConsultInfoDTOList?.designType,
                    id:  status == 90 ? undefined: state?.consultHvacDesignItemVOList?.[0]?.id,
                    projectAttachment:values.cardConsultInfoDTOList?.projectAttachment?JSON.stringify(values.cardConsultInfoDTOList.projectAttachment): '',
                    projectCategory: values.cardConsultInfoDTOList?.projectCategory,
                    projectOverviewRequirement: values.cardConsultInfoDTOList?.projectOverviewRequirement
                }
            ],
            correspondingBusinessDept: values.correspondingBusinessDept,
            engineeringDescription: values.engineeringDescription,
            id: status == 90 ? undefined: id,
            opptyProjectId: values.opptyProjectId,
            status: status
        }
        saveHvac(formatData).then(res => {
            if (res.data) {
                message.success('保存草稿成功！')
                ReactBus.$emit('closeCurrentPage')
            }
        })
    }
    const onSubmit = () => {
        formRef.current?.validateFields().then(values => {
            setSubmitLoading(true)
            const formatData = {
                cardConsultInfoDTOList: [
                    {
                        designType: values.cardConsultInfoDTOList.designType,
                        id: status == 90 ? undefined: state?.consultHvacDesignItemVOList?.[0]?.id,
                        projectAttachment: JSON.stringify(values.cardConsultInfoDTOList.projectAttachment),
                        projectCategory: values.cardConsultInfoDTOList.projectCategory,
                        projectOverviewRequirement: values.cardConsultInfoDTOList.projectOverviewRequirement
                    }
                ],
                correspondingBusinessDept: values.correspondingBusinessDept,
                engineeringDescription: values.engineeringDescription,
                id: status == 90 ? undefined :id,
                opptyProjectId: values.opptyProjectId,
                status: status
            }
            submitHvac(formatData).then(res => {
                if (res.data) {
                    message.success('提交成功！')
                    ReactBus.$emit('closeCurrentPage')
                }
            }).finally(() => {
                setSubmitLoading(false)
            })
        })
    }
    return (
        <div style={{paddingBottom: '50px'}}>
            <FormRender
                ref={formRef}
                removeHiddenData={false}
                schema={schema(false)}
                widgets={{ projectChoose, optionView }}
            />
            <div style={{display: 'flex', justifyContent: 'center', position: 'fixed', borderTop: '1px solid #ecebf0',zIndex:1000,bottom: 0,left: 0,right:0, background: 'white', paddingTop: '12px'}}>
                <Space size={16} direction="horizontal" align="center">
                    <Button key="back" onClick={() => ReactBus.$emit('closeCurrentPage')}>
                        取消
                    </Button>
                    {/* 有单号的时候不能存草稿 */}
                    {
                        status !== 23 &&
                        <Button onClick={onStash}>
                        存草稿
                        </Button>
                    }
                    
                    <Button key="submit" type="primary" loading={submitLoading} onClick={onSubmit}>
                        提交
                    </Button>
                </Space>
            </div>
            <ChooseModal
                searchObj={{
                    // 自己负责的项目数据，且项目状态 !=【已丢单|已流标|草稿|审批中|已驳回|已关闭|已丢标】
                    listTypeList: [1, 2],
                    excludeProjectStatusList: [88, 92, 132, 131, 22, 23, 1],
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
        </div>
    )
}