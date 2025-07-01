import { Form, Input } from 'antd'
import React from 'react'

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
