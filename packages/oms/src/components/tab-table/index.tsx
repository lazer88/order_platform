import useLocation from '@/hooks/use-location'
import React, { useMemo } from '@shared/deps/react'
import { Location, FCP, Tab } from './interface'
import { Tabs } from '@shared/deps/antd'

import { useMemoizedFn } from 'ahooks'
import { eventBus } from '@/utils/common'
import TableRender, { TableReference } from '@/components/table'
import style from './style.module.scss'

const Index: React.FC<Partial<FCP>> = props => {
	const { items: _items } = props
	const { state: History } = useLocation() as Location

	const items = useMemo(() => {
		return _items?.map((item, index) => {
			const { ref, title, properties, actions, table, alert, key = index.toString(), onRequest } = item
			return {
				label: title,
				children: (
					<TableRender
						ref={ref}
						tabKey={key}
						properties={properties}
						actions={actions}
						alert={alert}
						table={table}
						onRequest={onRequest}
					/>
				),
				key
			}
		})
	}, [_items])

	const onChange = useMemoizedFn((key: string) => {
		eventBus.$emit('update-sub-menu', { ...History, tabKey: key })
		props.onChange?.(key)
	})

	return <Tabs className={style.tabs} activeKey={History?.tabKey} items={items} onChange={onChange} />
}

export type { Tab, TableReference }

export default React.memo(Index)
