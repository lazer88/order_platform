import { Popover, Space, Tag } from '@shared/deps/antd'
import React, { RefObject, useMemo, useRef } from '@shared/deps/react'
import Template from '@/components/template'
import { FCP, FileItem } from './interface'
import FileTag from './file-tag'
import style from './style.module.scss'
import { cx } from '@shared/deps'
import type { TooltipRef } from '@shared/deps/antd'

const Index: React.FC<FCP> = props => {
	const pr = useRef<TooltipRef>(null)
	const list = useMemo(() => {
		const copy = typeof props.value === 'string' ? JSON.parse(props.value ?? '{}') : props.value
		return (copy instanceof Array ? copy : [copy]) as Partial<FileItem>[]
	}, [props.value])

	const first = useMemo(() => {
		const [first] = list
		return first
	}, [list])

	const firstOther = useMemo(() => {
		return list.filter(item => item !== first)
	}, [list])

	const onElementClick = () => {
		pr.current?.nativeElement.click()
	}

	return (
		<Template open={!!first} fillers={'-'}>
			<div className={style.file_view}>
				<FileTag {...first} />
				<Template open={!!firstOther.length}>
					<Popover
						ref={pr}
						trigger={['click', 'hover']}
						content={
							<Space className={style.file_view} direction="vertical">
								{firstOther.map((item, index) => (
									<FileTag key={index} onElementClick={onElementClick} {...item} />
								))}
							</Space>
						}
					>
						<div className={cx(style.file_tag, style.file_tag_other)}>+{firstOther.length}...</div>
					</Popover>
				</Template>
			</div>
		</Template>
	)
}

export default Index
