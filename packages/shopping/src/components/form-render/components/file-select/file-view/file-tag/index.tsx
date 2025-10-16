import React from 'react'
import { Columns } from '../../interface'
import { CloseOutlined } from '@ant-design/icons'
import { Typography } from 'antd'
import { useMemoizedFn } from 'ahooks'
import Template from '@/components/template'
import FilePreview from '../file-preview'
import style from './style.module.scss'
import cx from 'classnames'

interface FCP extends Columns {
	className: string
	onClose: (id: React.Key) => void
}

const Index: React.FC<Partial<FCP>> = props => {
	const onClose = useMemoizedFn((e: React.MouseEvent) => {
		const { id, ossUrl = '', onClose } = props
		e.stopPropagation()
		onClose?.(id ?? ossUrl)
	})

	return (
		<div className={cx(style.file_tag, props.className)} title={props.fileName}>
			<span className={style.file_name}>{props.fileName}</span>
			<FilePreview {...props} />
			<Template open={!!props.onClose}>
				<Typography.Text
					type="secondary"
					style={{ cursor: 'pointer', lineHeight: 1, fontSize: 12 }}
					onClick={onClose}
				>
					<CloseOutlined />
				</Typography.Text>
			</Template>
		</div>
	)
}

export default React.memo(Index)
