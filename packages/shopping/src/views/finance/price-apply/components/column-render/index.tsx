import Template from '@/components/template'
import React, { useMemo } from '@shared/deps/react'
import { ColumnWidgetProps } from './interface'
import widgets from './widgets'

const Index: React.FC<ColumnWidgetProps> = props => {
	const { record, editTable, state, detail, status, sceneType, dataIndex, index, children, ...restProps } =
		props

	const RenderView = useMemo(() => widgets[dataIndex] ?? (() => <></>), [dataIndex])

	return (
		<td {...restProps}>
			<Template open={editTable} fillers={children}>
				<RenderView
					record={record}
					state={state}
					detail={detail}
					dataIndex={dataIndex}
					status={status}
					sceneType={sceneType}
				/>
			</Template>
		</td>
	)
}

export default React.memo(Index)
