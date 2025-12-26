import React from 'react'
import { Button, InputNumber, Popover, Space } from '@shared/deps/antd'
import { UndoOutlined } from '@ant-design/icons'
import Template from '@/components/template'

interface FCP {
	defaultWidth: number
	value: number
	hasSubLevel: boolean
	onChange: (value?: number | null) => void
}

const Index: React.FC<Partial<FCP>> = props => {
	const { defaultWidth, value, hasSubLevel, onChange } = props
	return (
		<Template open={!hasSubLevel} fillers={'--'}>
			<Space>
				<InputNumber value={value} placeholder={'请输入宽度'} min={70} max={1000} onChange={onChange} />
				<Popover content={`恢复默认值：${defaultWidth ? defaultWidth + 'px' : '自适应'}`}>
					<Button
						type={'text'}
						disabled={!value}
						icon={<UndoOutlined />}
						onClick={() => onChange?.(defaultWidth)}
					/>
				</Popover>
			</Space>
		</Template>
	)
}

export default React.memo(Index)
