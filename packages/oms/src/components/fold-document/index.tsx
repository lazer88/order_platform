import { useSetState, useSize, useUpdateLayoutEffect } from '@shared/deps/ahooks'
import { Button, Dropdown } from '@shared/deps/antd'
import { ToTopOutlined } from '@ant-design/icons'
import { onMouseDown } from './utils'
import { FCP, FoldRef, State } from './interface'
import React, { useImperativeHandle, useMemo, useRef } from '@shared/deps/react'
import style from './style.module.scss'
import { cx } from '@shared/deps'
import _ from '@shared/deps/lodash'

// 防抖时间
const wait = 100

const Index = React.forwardRef<FoldRef, Partial<FCP>>((props, ref) => {
	const foldRef = useRef<HTMLDivElement>(null)
	const btnRef = useRef<HTMLDivElement>(null)
	const [state, setState] = useSetState<Partial<State>>({ fold: false, width: 0, height: 0 })
	const foldSize = useSize(foldRef?.current)

	const onFold = (fold: boolean) => {
		const node = foldRef.current
		const { clientHeight = 0 } = node ?? {}
		if (fold === state.fold) return
		if (fold) {
			node?.animate({ height: [`${clientHeight}px`, '0'], opacity: [1, 0] }, { duration: 300 }).finished.then(
				() => {
					node.style.height = '0px'
					setState({ height: clientHeight })
				}
			)
		} else {
			node?.animate({ height: ['0', `${state.height}px`], opacity: [0, 1] }, { duration: 300 }).finished.then(
				() => {
					node.removeAttribute('data-fold-height')
					node.removeAttribute('style')
				}
			)
		}
		setState({ fold })
		props.onChange?.(fold)
	}

	const foldDebounce = useMemo(() => _.debounce(onFold, wait), [onFold])

	const items = [
		{
			key: 'flod',
			label: '折叠',
			onClick: () => foldDebounce(true)
		}
	]

	const init = () => {
		const btn = btnRef.current
		const { width, height } = foldSize ?? {}
		if (btn && state.fold) {
			const container = btn.parentElement as HTMLElement
			const btnRect = btn.getBoundingClientRect()
			const containerRect = container.getBoundingClientRect()

			// 计算按钮与容器四边的距离
			const distanceToLeft = btnRect.left - containerRect.left
			const distanceToRight = containerRect.right - btnRect.right
			const distanceToTop = btnRect.top - containerRect.top
			const distanceToBottom = containerRect.bottom - btnRect.bottom
			// 找到最近的边
			const minDistance = Math.min(distanceToLeft, distanceToRight, distanceToTop, distanceToBottom)

			// 吸附到最近的边
			if (minDistance === distanceToLeft) {
				btn.style.left = '0px'
			} else if (minDistance === distanceToRight) {
				btn.style.left = `${containerRect.width - btnRect.width}px`
			} else if (minDistance === distanceToTop) {
				btn.style.top = '0px'
			} else if (minDistance === distanceToBottom) {
				btn.style.top = `${containerRect.height - btnRect.height}px`
			}
		}
		props.onResize?.({ width, height })
	}

	const debounceInit = useMemo(() => _.debounce(init, wait), [init])

	useImperativeHandle(ref, () => ({
		view: foldRef?.current,
		btn: btnRef?.current,
		setFold: foldDebounce
	}))

	useUpdateLayoutEffect(debounceInit, [foldSize])

	return (
		<>
			<Dropdown menu={{ items }} trigger={['contextMenu']}>
				<div ref={foldRef} className={cx(style.fold_document, { [style.fold]: state.fold })}>
					{props.children}
				</div>
			</Dropdown>
			<Button
				ref={btnRef as unknown as React.Ref<HTMLButtonElement | HTMLAnchorElement>}
				className={cx(style.fold_btn, { [style.fold]: state.fold })}
				shape="circle"
				icon={<ToTopOutlined />}
				title="展开"
				onMouseDown={e => onMouseDown(e, () => foldDebounce(false))}
			/>
		</>
	)
})

export type { FoldRef }

export default Index
