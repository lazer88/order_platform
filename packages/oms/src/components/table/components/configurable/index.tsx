import React, { useMemo } from '@shared/deps/react'
import { useMemoizedFn, useSetState, useUpdateLayoutEffect } from '@shared/deps/ahooks'
import { SettingOutlined } from '@ant-design/icons'
import { ColumnsType, FCP, State } from './interface'
import type { Reference } from 'rc-table'
import { Button, Table } from '@shared/deps/antd'
import { getColumns } from './util'
import ConfigModal from './components/config'
import headerCell from './components/header/cell'
import bodyCell from './components/body/cell'
import style from './style.module.scss'
import _ from 'lodash'

const Index = React.forwardRef<Reference, Partial<FCP>>((props, ref) => {
	const { columns: _columns, components: _components, summary: _summary, ...restProps } = props
	const [state, setState] = useSetState<Partial<State>>({})

	const components = useMemo(() => {
		return {
			..._components,
			header: { ..._components?.header, cell: headerCell },
			body: { ..._components?.body, cell: bodyCell }
		}
	}, [_components, state.config])

	const resize = useMemoizedFn((cellId: string, width: number) => {
		const { config = {} } = state
		setState({ config: { ...config, [cellId]: { ...config[cellId], width } } })
	})

	const stop = useMemoizedFn(() => {
		setState({ version: Date.now() })
	})

	const columns = useMemo(() => {
		const { config } = state
		return getColumns({ columns: _columns, config, resize, stop })
	}, [state.config, _columns])

	const onOk = useMemoizedFn(config => {
		console.log(config)
		setState({ open: false, config })
	})

	return (
		<div className={style.table_wrapper}>
			<Table ref={ref} {...restProps} components={components} columns={columns} scroll={{ x: 'max-content' }} />
			<Button className={style.config} icon={<SettingOutlined />} onClick={() => setState({ open: true })} />
			<ConfigModal
				open={state.open}
				version={state.version}
				records={columns}
				onCancel={() => setState({ open: false })}
				onOk={onOk}
			/>
		</div>
	)
})

export type { FCP as TableProps, ColumnsType }

export default React.memo(Index)
