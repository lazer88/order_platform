import React, { useRef } from '@shared/deps/react'
import { Popover } from '@shared/deps/antd'
import { CloudDownloadOutlined } from '@ant-design/icons'
import type { Schema } from '../../interface'
import modules from '../../style.module.scss'

interface FCP {
	value?: { name: string; url?: string; id?: number }[]
	data?: Record<string, any>
	schema: Schema
}

const Index: React.FC<FCP> = props => {
	const parentRef = useRef<HTMLDivElement>(null)
	const { value, schema } = props
	const { name, id, url } = value?.[0] || {}
	const list = value instanceof Array ? value?.filter((v, i) => i !== 0) : []

	const onDownload = ({ id, name, url }: { id?: number; name: string; url?: string }) => {
		if (id) {
			schema.props?.onDownload?.({ id, name })
		}
		if (url) {
			console.log(url)
		}
	}

	return name ? (
		<div ref={parentRef} className={modules.file}>
			<span className={`file-tag file-content`}>
				<Popover content={name} placement="topLeft">
					<span className="file-name">{name}</span>
				</Popover>
				{schema.props?.download ? (
					<CloudDownloadOutlined title={`下载${name}`} onClick={() => onDownload({ id, name, url })} />
				) : (
					<></>
				)}
			</span>
			{list?.length ? (
				<Popover
					content={
						<>
							{list?.map((e, i) => {
								const { name, id, url } = e
								return (
									<span className="file-tag" key={i}>
										<Popover content={name} placement="topLeft">
											<span className="file-name">{name}</span>
										</Popover>
										{schema.props?.download ? (
											<CloudDownloadOutlined
												title={`下载${name}`}
												onClick={() => onDownload({ id, name, url })}
											/>
										) : (
											<></>
										)}
									</span>
								)
							})}
						</>
					}
					getPopupContainer={() => parentRef.current || document.body}
				>
					<span className="file-tag">{list?.length}</span>
				</Popover>
			) : (
				<></>
			)}
		</div>
	) : (
		<>--</>
	)
}

export default Index
