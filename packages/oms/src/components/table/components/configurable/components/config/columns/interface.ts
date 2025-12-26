import { WidgetProps } from 'form-render'
import { ColumnType, AnyObject } from '@shared/deps/antd'
import { ColumnsType } from '../../../interface'
import React from 'react'
import { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'

interface FCP extends WidgetProps {
	value: ColumnsType
}

interface CurrentColumnType<RecordType = AnyObject> extends ColumnType<RecordType> {
	editable?: boolean
	element?: React.FC<Partial<ChildrenProps>>
}

interface ChildrenProps {
	id: string
	value: any
	sub: boolean
	listeners: SyntheticListenerMap
	setActivatorNodeRef: (node: HTMLElement | null) => void
	onChange: (value: any) => void
}

interface CurrentColumnGroupType<RecordType = AnyObject> extends Omit<CurrentColumnType<RecordType>, 'dataIndex'> {
	children: CurrentColumnsType<RecordType>
}

type CurrentColumnsType<RecordType = AnyObject> = (CurrentColumnType<RecordType> | CurrentColumnGroupType<RecordType>)[]

export type { FCP, CurrentColumnType, ChildrenProps, CurrentColumnsType }
