import { useState } from "@shared/deps/react"
import { Rate, Radio, Button, message, Card, Spin } from '@shared/deps/antd'
import TitleBar from "@/components/title-bar"
import { singleHvacEvaluation } from "@/api/consult/hvac"

type Props = {
    /** 当前行的销售评价主ID */
    evaluationId: number
    /**  HVAC design id，用于刷新详情 */
    hvacDesignId: number
    /** 提交成功后触发，传入更新后的评价状态 */
    onSuccess: (newStatus: number) => void
}

export default ({ evaluationId, hvacDesignId, onSuccess }: Props) => {
    const [loading, setLoading] = useState(false)
    const [form, setForm] = useState({
        replyTimeliness: 0,
        technicianAttitude: 0,
        meetProjectRequirement: undefined as 0 | 1 | undefined,
        unsatisfiedReason: '',
    })

    const handleSubmit = async () => {
        if (!form.replyTimeliness) return message.warning('请对答复及时性评分')
        if (!form.technicianAttitude) return message.warning('请对技术员态度评分')
        if (form.meetProjectRequirement === undefined) return message.warning('请选择是否满足项目需求')
        if (form.meetProjectRequirement === 1 && !form.unsatisfiedReason.trim()) {
            return message.warning('请填写不满足原因')
        }

        setLoading(true)
        try {
            await singleHvacEvaluation({
                idList: [evaluationId],
                replyTimeliness: form.replyTimeliness,
                technicianAttitude: form.technicianAttitude,
                meetProjectRequirement: form.meetProjectRequirement,
                unsatisfiedReason: form.meetProjectRequirement === 1 ? form.unsatisfiedReason : '',
            })
            message.success('评价提交成功')
            onSuccess(2) // 2 = 已评价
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
                    <div style={{ display: 'grid', gap: 16 }}>
                        {/* 答复及时性 */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ color: '#666', minWidth: 130 }}>答复及时性：</span>
                            <Rate
                                value={form.replyTimeliness}
                                onChange={v => setForm(f => ({ ...f, replyTimeliness: v }))}
                                character={<span style={{ fontSize: 20 }}>★</span>}
                            />
                            <span style={{ color: '#FADB14', marginLeft: 4 }}>{form.replyTimeliness}星</span>
                        </div>

                        {/* 技术员态度 */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ color: '#666', minWidth: 130 }}>技术员态度：</span>
                            <Rate
                                value={form.technicianAttitude}
                                onChange={v => setForm(f => ({ ...f, technicianAttitude: v }))}
                                character={<span style={{ fontSize: 20 }}>★</span>}
                            />
                            <span style={{ color: '#FADB14', marginLeft: 4 }}>{form.technicianAttitude}星</span>
                        </div>

                        {/* 是否满足项目需求 */}
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                            <span style={{ color: '#666', minWidth: 130 }}>是否满足项目需求：</span>
                            <Radio.Group
                                value={form.meetProjectRequirement}
                                onChange={e => setForm(f => ({ ...f, meetProjectRequirement: e.target.value }))}
                            >
                                <Radio value={0}>满足</Radio>
                                <Radio value={1}>不满足</Radio>
                            </Radio.Group>
                        </div>

                        {/* 不满足原因 */}
                        {form.meetProjectRequirement === 1 && (
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                                <span style={{ color: '#666', minWidth: 130 }}>不满足原因：</span>
                                <textarea />
                            </div>
                        )}

                        {/* 提交按钮 */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                            <Button type="primary" onClick={handleSubmit} loading={loading}>
                                提交评价
                            </Button>
                        </div>
                    </div>
                </Spin>
        </div>
    )
}
