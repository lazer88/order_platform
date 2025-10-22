import React, { useMemo } from 'react'
import { Popover } from '@shared/deps/antd'
import { FCP } from './interface'
import Template from '@/components/template'
import FileTag from './file-tag'
import style from './style.module.scss'

const Index: React.FC<Partial<FCP>> = props => {
	const files = useMemo(() => {
		const { value } = props
		return value ? (Array.isArray(value) ? value : [value]) : []
	}, [props.value])

	const first = useMemo(() => {
		const [first] = files
		return first
	}, [files])

	const fold = useMemo(() => {
		const [, ...rest] = files
		return rest
	}, [files])

	return (
		<div className={style.file_view_container}>
			<FileTag className={style.file_first} {...first} onClose={props.onClose} />
			<Template open={fold.length > 0}>
				<Popover
					content={
						<div className={style.file_view_fold}>
							{fold.map(file => {
								const { id, ossUrl } = file
								return <FileTag {...file} onClose={props.onClose} key={id ?? ossUrl} />
							})}
						</div>
					}
				>
					<div className={style.file_view_fold_count}>{fold.length}</div>
				</Popover>
			</Template>
		</div>
	)
}

export default React.memo(Index)
