import { projectInfo, ProjectValue } from "@/views/consult/consult-technology/product-selection/config"
import { Button, Descriptions, Form, FormInstance, Input } from "@shared/deps/antd"
import modules from '../index.module.scss'
import noData from '@/assets/images/nodata.png'
import { useBoolean } from "@/hooks"
import ChooseModal from "@/components/choose-modal"
import { useSelector } from "react-redux"
import { StoreState } from "@/store"
import { useMemoizedFn } from "@shared/deps/ahooks"
import { getOpptyProjectInfoDetail } from "@/api/consult/technical"
import { deliveryProjectChooseColumn, deliveryProjectSearchSchema } from "@/views/consult/consult-order/delivery/create/config"
import { getUserProjectPageList } from "@/api/consult/order-fob"
import { useEffect } from "react"

interface IProps {
    id?: string | number
    projectDetail?: ProjectValue
    setProjectDetail: React.Dispatch<React.SetStateAction<ProjectValue | undefined>>
    dict: any
    projectForm: FormInstance<any>
    isInitialized?: boolean
}

export default function Index(props: IProps) {
    const { user } = useSelector((store: StoreState) => store.counter)
    const { projectDetail, setProjectDetail, dict, projectForm } = props
    const [open, modal] = useBoolean(false)
    const openModal = () => {
        modal.on()
    }

    const handleSelectModalGoods = useMemoizedFn(values => {
        getOpptyProjectInfoDetail({ id: values?.id }).then(({ data }) => {
            setProjectDetail({ ...data, id: values?.id })
        })
    })

    useEffect(() => {
        if (!props?.isInitialized) return;
        if(projectDetail?.consultId){
            modal.off()
        }else{
            modal.on()
        }
    }, [projectDetail?.consultId, props?.isInitialized])

    return (
        <>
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
        </>
        
    )
}