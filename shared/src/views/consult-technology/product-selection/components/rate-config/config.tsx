import { Schema, WidgetProps } from "@/components/form-render"
import { Rate } from "@shared/deps/antd"

const rateReadOnly = (props: WidgetProps) => {
    return <div style={{ display: 'flex', alignContent: 'center' }}>
        <Rate value={props?.value} disabled></Rate>
        {
            props?.value >= 0 && <span style={{ marginLeft: '8px' }}>{props?.value}星</span>
        }
    </div>
}

const rateText = (props: WidgetProps) => {
    return <div style={{ display: 'flex', alignContent: 'center' }}>
        <Rate {...props}></Rate>
        {
            props?.value >= 0 && <span style={{ marginLeft: '8px' }}>{props?.value}星</span>
        }
    </div>
}

const textAreaOnly = (props: WidgetProps) => {
    return <div style={{ wordBreak: 'break-all' }}>{props?.value ? props?.value : '--'}</div>
}

const rateSchema = ( isDetail?: boolean ) => {
    const schema: Schema = {
        type: 'object',
        fieldCol: 24,
        column: 1,
        displayType: 'row',
        labelWidth: 140,
        properties: {
            replyTimeliness: {
                title: '答复及时性',
                type: 'number',
                widget: 'rateText',
                // default: 1,
                rules: [{ required: true }],
                readOnlyWidget: 'rateReadOnly',
                span: isDetail ? 12 : 24
            },
            technicianAttitude: {
                title: '技术员态度',
                type: 'number',
                widget: 'rateText',
                // default: 1,
                rules: [{ required: true }],
                readOnlyWidget: 'rateReadOnly',
                span: isDetail ? 12 : 24
            },
            meetProjectRequirement: {
                title: '是否满足项目需求',
                type: 'number',
                widget: 'radio',
                rules: [{ required: true }],
                props: {
                    options: [
                        { label: '满足', value: 0 },
                        { label: '不满足', value: 1 }
                    ]
                },
            },
            unsatisfiedReason: {
                type: 'string',
                title: '不满足原因',
                required: true,
                placeholder: '请输入不满足原因',
                hidden: '{{formData?.meetProjectRequirement !== 1}}',
                max: 300,
                widget: 'textArea',
                readOnlyWidget: 'textAreaOnly',
                rules: [{ required: true, message: '请输入不满足原因' }],
            },
        }
    }
    return schema
}

export { rateReadOnly, rateText, rateSchema, textAreaOnly }