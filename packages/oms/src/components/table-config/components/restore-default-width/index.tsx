import { Button, Popover } from '@shared/deps/antd'
import { RedoOutlined } from '@ant-design/icons'
import type { ColumnType } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'

interface FCP<RecordType extends object = any> {
	value: number
	originalWidth: ColumnType<RecordType>['width']
	onChange: (value: ColumnType<RecordType>['width']) => void
}

const Index: React.FC<Partial<FCP>> = props => {
	const type = useMemo(() => {
		const { originalWidth } = props
		return originalWidth ? `${originalWidth}px` : '自适应'
	}, [props.originalWidth])
	return (
		<Popover content={`恢复默认值（${type}）`}>
			<Button icon={<RedoOutlined />} onClick={() => props.onChange?.(props.originalWidth)} />
		</Popover>
	)
}

export default React.memo(Index)
