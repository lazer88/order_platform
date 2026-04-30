import { Tooltip, TooltipPlacement } from '@shared/deps/antd'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { useSize, useDebounceEffect } from '@shared/deps/ahooks'
import modules from './overLine.module.scss'
interface ITxt {
	children?: any //文字内容
	overLine?: number //默认内容超出两行显示tips
	tipClass?: string
	TxtWidth?: string // 自定义内容宽度
	placement?: TooltipPlacement // 方向
	wrapSign?: string //  自定义换行标识
	textAlign?: any //  文字位置居中状态
	autoWidth?: boolean
	popupText?: string
	style?: React.CSSProperties
}
// 后续优化根据页面大小变化更新是否显示tips

export default function overTxt(props: ITxt) {
	const {
		children,
		overLine,
		tipClass,
		TxtWidth,
		placement,
		wrapSign,
		autoWidth,
		popupText,
		textAlign = 'left'
	} = props
	const decRef: any = useRef()
	const [showTip, setShowTip] = useState(false)
	const ref = useRef(null)
	const size = useSize(ref)
	useDebounceEffect(
		() => {
			setShowTip(false)

			if (decRef.current && children) {
				if ((overLine && overLine >= 2) || !overLine) {
					if (decRef.current.scrollHeight > decRef.current.offsetHeight) {
						setShowTip(true)
					}
				} else if (overLine === 1) {
					if (decRef.current.scrollWidth > decRef.current.offsetWidth) {
						setShowTip(true)
					}
				}
			}
		},
		[decRef, children, size],
		{
			wait: 300
		}
	)

	// 自定义提示内容换行展示
	const getTitle = () => {
		let titleDom = <span style={{ color: '#333' }}>{popupText || children}</span>
		if (wrapSign) {
			if (typeof children == 'string' || children instanceof Array) {
				let childArr = typeof children == 'string' ? children.split(wrapSign) : children
				titleDom = (
					<div style={{ color: '#333' }}>
						{childArr?.map((item: string, index: number) => {
							return (
								<span key={index}>
									<span>{item + wrapSign}</span>
									<br />
								</span>
							)
						})}
					</div>
				)
			}
		}
		return titleDom
	}

	return (
		<div
			ref={ref}
			style={{
				display: 'inline-flex',
				width: TxtWidth ? TxtWidth : '100%',
				flex: TxtWidth ? 'none' : 1,
				justifyContent: textAlign,
				textAlign: textAlign
			}}
		>
			{showTip ? (
				<Tooltip
					color="#fff"
					placement={placement ? placement : 'top'}
					title={getTitle()}
					overlayClassName={tipClass}
				>
					<span
						className={overLine && overLine === 1 ? modules.myDesc2 : modules.myDesc}
						ref={decRef}
						style={{
							...props.style,
							WebkitLineClamp: overLine ? overLine : 2,
							lineClamp: overLine ? overLine : 2,
							width: !autoWidth ? '0' : 'auto'
						}}
					>
						{children}
					</span>
				</Tooltip>
			) : (
				<span
					className={overLine && overLine === 1 ? modules.myDesc2 : modules.myDesc}
					ref={decRef}
					style={{
						...props.style,
						WebkitLineClamp: overLine ? overLine : 2,
						lineClamp: overLine ? overLine : 2,
						width: !autoWidth ? '0' : 'auto'
					}}
				>
					{children}
				</span>
			)}
		</div>
	)
}
