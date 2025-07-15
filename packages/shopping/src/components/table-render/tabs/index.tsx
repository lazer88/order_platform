import React, { useImperativeHandle, useMemo } from '@shared/deps/react'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { SetState } from '@shared/deps/ahooks'
import { Tabs, TabsProps } from '@shared/deps/antd'
import { TableHistory, FCP } from './interface'
import Table from '../table'
import style from './style.module.scss'
import { TableRefProps } from '../table/interface'

const Index = React.forwardRef<Partial<TableRefProps>, Partial<FCP>>((props, ref) => {
	const [itemStart] = props.items ?? []
	const itemsRef = props.items?.map(() => React.createRef<TableRefProps>())
	const { defaultActiveKey = itemStart?.key ?? '0', history = {}, setHistory, ...restProps } = props
	const setCurrntHistory = useMemoizedFn((key: string, value: Partial<TableHistory>) => {
		setHistory?.({ tab: { ...history?.tab, [key]: { ...history?.tab?.[key], ...value } } })
	})

	const items: TabsProps['items'] = useMemo(() => {
		const { items } = props
		return items?.map((item, index) => {
			const { tab } = history
			const { label, key = index.toString(), ...restProps } = item

			const currentHistory = tab?.[key] ?? {}

			const setHistory: SetState<Partial<TableHistory>> = values => {
				if (typeof values !== 'function') {
					setCurrntHistory(key, values as Partial<TableHistory>)
				}
			}

			return {
				label,
				key,
				children: (
					<Table
						ref={itemsRef?.[index]}
						// cacheKey={key}
						type="tab"
						tableId={key}
						history={currentHistory}
						setHistory={setHistory}
						{...restProps}
					/>
				)
			}
		})
	}, [props.items, history?.tab])

	const onChange = useMemoizedFn((tabKey: string) => {
		console.log('tabKey', tabKey)
        setHistory?.({ tabKey })
        console.log(history)
		props.onChange?.(tabKey)
	})

	useImperativeHandle(ref, () => ({
		itemsRef
	}))

	return (
		<div className={style.tabs}>
			<Tabs
				{...restProps}
				defaultActiveKey={defaultActiveKey}
				activeKey={history?.tabKey}
				items={items}
				onChange={onChange}
			/>
		</div>
	)
})

export type { FCP as TabsProps, TableHistory }

export default React.memo(Index)
