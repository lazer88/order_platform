import { useRef, useState } from "@shared/deps/react"
import { Rate, Radio, Button, message, Card, Spin, Row, Col } from '@shared/deps/antd'
import TitleBar from "@/components/title-bar"
import { singleHvacEvaluation } from "@/api/consult/hvac"
import FormRender, { FormInstance } from "@/components/form-render"
import { rateReadOnly, rateSchema, rateText, textAreaOnly } from '@shared/src/views/consult-technology/product-selection/components/rate-config/config'
import { hvacRateSchema } from "@shared/src/views/consult-hvac/config"

type Props = {
    evaluationId: number
    /** 提交成功后触发，传入更新后的评价状态 */
    onSuccess: (newStatus: number) => void
}

export default ({ evaluationId, onSuccess }: Props) => {
    const [loading, setLoading] = useState(false)
        const form = useRef<FormInstance>(null)
    

    const handleSubmit = async () => {
        setLoading(true)
        try {
            const value = await form?.current?.validateFields()
            const res = await singleHvacEvaluation({
                idList: [evaluationId],
                ...value
            })
            if (res.data) {
                message.success('评价提交成功')
                onSuccess(2) // 2 = 已评价
            }
        } catch (e) {
            // error handled by axios interceptor
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ marginBottom: 16 }}>
            <TitleBar label={'服务评价'} />
            <Spin spinning={loading}>
                <FormRender
                    colon
                    ref={form}
                    schema={{
                        type: 'object',
                            fieldCol: 24,
                            column: 2,
                            displayType: 'row',
                            labelWidth: 140,
                            properties: hvacRateSchema
                    }}
                    widgets={{ rateReadOnly, rateText, textAreaOnly }}
                />
                        {/* 提交按钮 */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                            <Button type="primary" onClick={handleSubmit} loading={loading}>
                                提交评价
                            </Button>
                        </div>
                </Spin>
        </div>
    )
}
