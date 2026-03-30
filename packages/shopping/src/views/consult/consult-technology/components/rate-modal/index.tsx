import FormRender, { FormInstance, Schema, WidgetProps } from "@/components/form-render"
import { Button, Modal, Rate, Tag } from "@shared/deps/antd"
import { useEffect, useRef, useState } from '@shared/deps/react'
import { Columns } from "../../config"
import { CloseOutlined } from '@ant-design/icons';
// import { rateReadOnly, rateSchema, rateText } from "./config";
import { rateReadOnly, rateSchema, rateText, textAreaOnly } from '@shared/src/views/consult-technology/product-selection/components/rate-config/config'
export type RateModalProps = {
    title: string | JSX.Element
    type?: 'single' | 'multiple'
    visible: boolean
    loading?: boolean
    onCancel?: () => void
    onConfirm?: (value: any) => void
    width?: number
    consultList?: Columns[]
    consultTechnologyId?: number
}

const RateModal: React.FC<RateModalProps> = props => {

    const form = useRef<FormInstance>(null)
    const [isEnter, setIsEnter] = useState(false)
    const [itemCodeList, setItemCodeList] = useState<Columns[]>([])

    const {
        title,
        loading,
        visible,
        onCancel,
        onConfirm,
        type,
        width,
        consultList,
        consultTechnologyId
    } = props

    useEffect(() => {
        if (consultList && consultList?.length > 0) {
            setItemCodeList(consultList)
        }
    }, [consultList])

    useEffect(() => {
        if(visible === true){
            setIsEnter(false)
        }
    }, [visible])

    const defaultFooter = [
        <Button key="back" type="primary" ghost onClick={() => onCancel && onCancel()}>
            取消
        </Button>,
        <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={async () => {
                const value = await form?.current?.validateFields()
                console.log(value);
                setIsEnter(true)
                // onConfirm?.()
            }}
        >
            提交评价
        </Button>
    ]

    const enterFooter = [
        <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={async () => {
                const value = await form?.current?.validateFields()
                console.log(value);
                onConfirm?.({
                    ...value, 
                    itemCodeList: type === 'multiple' ? itemCodeList?.map(item => item.itemCode) : undefined,
                    consultTechnologyId: type === 'single' ? consultTechnologyId : undefined
                })
            }}
        >
            确认
        </Button>
    ]

    return (
        <Modal
            destroyOnHidden
            closable
            title={title}
            open={visible}
            onCancel={onCancel}
            footer={isEnter ? enterFooter : defaultFooter}
            width={width}
        >
            <>
                {
                    type === 'multiple' && <div style={{ borderBottom: '1px solid #f0f0f0', marginBottom: '16px', paddingBottom: '11px' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            已选择 <span style={{ color: '#503fa6', fontWeight: '600', margin: '0 5px' }}>{itemCodeList?.length}</span>  项
                        </div>
                        <div style={{ fontWeight: '600', marginBottom: '5px' }}>咨询子单号</div>
                        {
                            itemCodeList?.map((item) => {
                                return <Tag
                                    closeIcon={<CloseOutlined style={{ color: '#333333' }} />}
                                    color="#edecf6"
                                    style={{ color: '#333333', marginBottom: '5px' }}
                                    closable={!isEnter}
                                    key={item.id}
                                    onClose={() => {
                                        const newTags = itemCodeList.filter((tag) => tag?.id !== item?.id);
                                        setItemCodeList(newTags);
                                    }}>

                                    {item.itemCode}
                                </Tag>
                            })
                        }
                    </div>
                }
                <FormRender
                    readOnly={isEnter}
                    ref={form}
                    schema={rateSchema(false)}
                    widgets={{ rateReadOnly, rateText, textAreaOnly }}
                ></FormRender>
            </>
        </Modal>
    )
}

export default RateModal