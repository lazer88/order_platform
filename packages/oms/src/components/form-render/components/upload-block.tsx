import React, { useEffect, useState } from '@shared/deps/react'
import { Button, Image, Popconfirm } from '@shared/deps/antd'
import { EyeOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons'
import { FormInstance, Schema } from '../index'
import uploadHandle from './config/upload-handle'
import { useSetState } from '@shared/deps/ahooks'

type UploadProps = {
	accept?: string
	singleMaxSize: number
	singleDocumentMaxSize: number
	allMaxSize: number
	maxNum: number
	multiple?: boolean
	disabled?: boolean
	title?: string
	addons?: {
		dataPath: string
	} & FormInstance
	schema?: Schema
	value?: { name: string; size: number; src: string; noPicture?: boolean }[]
	upName?: string
}
const Index: React.FC<UploadProps> = props => {
	const [loading, setLoading] = useState(false)
	const [visible, setVisible] = useSetState<{ [key: number]: boolean }>({})
	const onResetFile = (i: number) => {
		props.addons?.setValueByPath(
			props.addons.dataPath,
			props.value?.filter((_, _i) => _i !== i)
		)
	}

	const onUpload = () => {
		uploadHandle({
			...props,
			loading,
			dataPath: props.addons?.dataPath,
			setLoading,
			setValueByPath: props.addons?.setValueByPath || (() => { }),
			setValues: props.addons?.setValues || (() => { })
		})
	}
	return (
		<div>
			<ul className="upload-block">
				{props.value?.map((e, i: number) => {
					return (
						<li key={i}>
							<div className="image-block">
								<img src={e.src} alt={e.name} style={{ maxHeight: '100%', maxWidth: '100%' }} />
								<div className="image-mask">
									<EyeOutlined onClick={() => setVisible({ [i]: true })} />
									{!props.disabled &&
										<Popconfirm title={`确认删除: ${e.name}`} onConfirm={() => onResetFile(i)}>
											<DeleteOutlined />
										</Popconfirm>
									}
									<Image
										src={e.src}
										style={{ display: 'none' }}
										preview={{ visible: visible[i], onVisibleChange: (e: boolean) => setVisible({ [i]: e }) }}
									/>
								</div>
							</div>
							<span className="image-name">{e.name}</span>
						</li>
					)
				})}
				{props.maxNum > (props.value?.length || 0) && !props.disabled && (
					<li>
						<Button className="upload-btn" loading={loading} icon={<UploadOutlined />} onClick={onUpload}>
							{props.upName ? props.upName : `上传${props.schema?.title}`}
						</Button>
					</li>
				)}
			</ul>
		</div>
	)
}

export default Index
