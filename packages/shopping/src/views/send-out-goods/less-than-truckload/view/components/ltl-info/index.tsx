import { Button, Space, Table, Typography } from '@shared/deps/antd'
import React, { useCallback, useContext, useMemo } from '@shared/deps/react'
import { Columns, FCP, State } from './interface'
import { columnsFactory } from './config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import style from './style.module.scss'
import { AContext } from '@/components/approval'

const Index: React.FC<FCP> = props => {
	const [state, setState] = useSetState<Partial<State>>({ list: [{ id: Date.now() }] })
	const { taskName } = useContext(AContext)
	const columns = useMemo(() => {
		const { id } = props
		return columnsFactory({ id })
	}, [props.id])

	const selectedRowKeys = useMemo(() => {
		return props.value?.filter(item => item.isSelected).map(item => item.id ?? 0) || []
	}, [props.value])

	const onChange = useMemoizedFn((selectedRowKeys: React.Key[] = []) => {
		const [first] = selectedRowKeys
		const list = props.value?.map(item => {
			return {
				...item,
				isSelected: item.id === first
			}
		})
		props.onChange(list)
	})

	return (
		<Table
			className={style.table}
			rowSelection={{
				type: 'radio',
				selectedRowKeys,
				onChange
			}}
			rowKey={'id'}
			columns={columns}
			dataSource={props.value}
			pagination={false}
		/>
	)
}

export default Index
