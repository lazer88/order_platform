import { CloseOutlined } from '@ant-design/icons'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { Button, Modal, Rate, Space, Tag, message } from '@shared/deps/antd'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { IHVACTableItem } from '@shared/src/views/consult-hvac/interface'
import AsyncButton from '@shared/src/components/async-button'

export type EvaluationModalValue = {
    replyTimeliness: number
    technicianAttitude: number
    meetProjectRequirement: number
    unsatisfiedReason?: string
}

export type EvaluationModalProps = {
    visible: boolean
    mode: 'single' | 'batch'
    title?: string
    rows: IHVACTableItem[]
    onCancel: () => void
    onConfirm: (value: EvaluationModalValue & { consultHvacDesignId?: number; consultHvacDesignIds?: number[] }) => Promise<boolean>
}

const rateReadOnly = (props: any) => {
    return (
        <div style={{ display: 'flex', alignItems: 'center' }}>
            <Rate value={props?.value} disabled />
            {props?.value >= 0 && <span style={{ marginLeft: 8 }}>{props?.value}星</span>}
        </div>
    )
}

const rateInput = (props: any) => {
    return (
        <div style={{ display: 'flex', alignItems: 'center' }}>
            <Rate {...props} />
            {props?.value >= 0 && <span style={{ marginLeft: 8 }}>{props?.value}星</span>}
        </div>
    )
}

const getSchema = (): Schema => ({
    type: 'object',
    fieldCol: 24,
    column: 1,
    displayType: 'row',
    labelWidth: 150,
    properties: {
        replyTimeliness: {
            title: '答复及时性',
            type: 'number',
            widget: 'rateInput',
            readOnlyWidget: 'rateReadOnly',
            rules: [{ required: true, message: '请对答复及时性进行评分' }],
            span: 24
        },
        technicianAttitude: {
            title: '技术员态度',
            type: 'number',
            widget: 'rateInput',
            readOnlyWidget: 'rateReadOnly',
            rules: [{ required: true, message: '请对技术员态度进行评分' }],
            span: 24
        },
        meetProjectRequirement: {
            title: '是否满足项目需求',
            type: 'number',
            widget: 'radio',
            rules: [{ required: true, message: '请选择是否满足项目需求' }],
            props: {
                options: [
                    { label: '满足', value: 0 },
                    { label: '不满足', value: 1 }
                ]
            },
            span: 24
        },
        unsatisfiedReason: {
            title: '请填写不满足原因',
            type: 'string',
            widget: 'textArea',
            hidden: "{{formData?.meetProjectRequirement !== 1}}",
            rules: [
                { required: true, message: '请输入不满足原因' },
                { max: 300, message: '最多 300 字' }
            ],
            props: {
                rows: 4,
                maxLength: 300,
                showCount: true,
                placeholder: '请输入不满足原因'
            },
            span: 24
        }
    }
})


const EvaluationModal: React.FC<EvaluationModalProps> = props => {
    const { visible, mode, title, rows, onCancel, onConfirm } = props
    const formRef = useRef<FormInstance>(null)
    const [rowList, setRowList] = useState<IHVACTableItem[]>(rows)
    // 新增只读状态
    const [readonly, setReadonly] = useState(false)

    useEffect(() => {
        if (visible) {
            setRowList(rows)
            setReadonly(false)
        }
    }, [visible, rows])

    const handleRemove = useMemoizedFn((id: number) => {
        setRowList(prev => prev.filter(item => item.id !== id))
    })

    // 单个评价提交
    const handleConfirm = useMemoizedFn(async () => {
        if (readonly) {
            // 只读时点击“确定”关闭弹窗
            onCancel()
            setReadonly(false)
            return
        }
        const values = await formRef.current?.validateFields()
        if (mode === 'batch' && rowList.length === 0) {
            message.warning('请先选择需要评价的咨询单号')
            return
        }
        // onConfirm 支持 async，等外部返回成功再设只读
        const result = await onConfirm({
            ...values,
            idList: rowList.map(item => item.id)
        })
        // 单个评价，且返回成功，设为只读
        if (mode === 'single' && result === true) {
            setReadonly(true)
        }
    })

    // 动态 footer
    const modalFooter = readonly
        ? [
            <Button key="ok" type="primary" onClick={handleConfirm}>确定</Button>
        ]
        : [
            <Button key="cancel" type="primary" ghost onClick={onCancel}>取消</Button>,
            <AsyncButton key="submit" type="primary" onClick={
                async () => await handleConfirm()
            }>提交评价</AsyncButton>
        ]

    return (
        <Modal
            destroyOnHidden
            title={title}
            open={visible}
            onCancel={onCancel}
            footer={modalFooter}
            width={mode === 'batch' ? 760 : 520}
        >
            {mode === 'batch' && (
                <div style={{ marginBottom: 16, borderBottom: '1px solid #f0f0f0', paddingBottom: 12 }}>
                    <div style={{ marginBottom: 8, fontWeight: 600 }}>咨询子单号列表：</div>
                    <Space wrap>
                        {rowList.map(item => (
                            <Tag
                                key={item.id}
                                color="#edecf6"
                                closable
                                closeIcon={<CloseOutlined style={{ color: '#333333' }} />}
                                onClose={() => handleRemove(item.id)}
                                style={{ color: '#333333', marginBottom: 8 }}
                            >
                                {item.code || item.itemCode}
                            </Tag>
                        ))}
                    </Space>
                </div>
            )}
            <FormRender
                ref={formRef}
                schema={getSchema()}
                widgets={{ rateInput, rateReadOnly }}
                disabled={mode === 'single' && readonly}
            />
        </Modal>
    )
}

export default EvaluationModal
