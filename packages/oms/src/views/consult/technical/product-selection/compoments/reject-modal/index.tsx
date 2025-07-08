import FormRender, { FormInstance, Schema } from "@/components/form-render"
import { Modal } from "@shared/deps/antd"
import { useRef } from '@shared/deps/react'

type IRejectData = {
    content: String
}

interface IProps{
    open: boolean
    onOkMethod:  (value: IRejectData) => void
    onCancel: () => void
}

export default function Index(props: IProps) {
    const machineForm = useRef<FormInstance>(null)  
    const { onOkMethod, open, onCancel } = props
    const schema: Schema = {
        type: 'object',
        column: 1,
        displayType: 'row',
        properties: {
            content: {
                width: '100%',
                title: '驳回意见',
                type: 'string',
                widget: 'textArea',
                fieldCol: 22,
                // labelCol: 2,
                max: 300,
                required: true,
                // required: '{{ formData.actionType == 2 }}',
                placeholder: '请输入驳回意见(300字符内)',
                props: {
					showCount: true
				}
            }
        }
    }
    return (
        <Modal
            title="驳回给用户"
            open={open}
            okText={'确定'}
            cancelText={'取消'}
            onOk={async() => {
                machineForm.current?.validateFields().then(res => {
                    console.log('res', res)
                    onOkMethod?.(res)
                })
            }}
            onCancel={() => onCancel()}
        >
            <FormRender ref={machineForm} schema={schema}></FormRender>
        </Modal>
    )
}