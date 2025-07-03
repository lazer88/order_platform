import { Form, Input } from '@shared/deps/antd'
import React from '@shared/deps/react'

const Index: React.FC<{ id: string; index: number; dataIndex: string }> = props => {
    const ValueShow = ({ value }: any) => {
        return value ?? '--'
    }
    return (
        <Form.Item name={[props.index, props.dataIndex]} >
            <ValueShow></ValueShow>
        </Form.Item>
    )
}

export default React.memo(Index)
