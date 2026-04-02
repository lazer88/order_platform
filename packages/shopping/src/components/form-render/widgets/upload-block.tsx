import { useEffect, useState } from '@shared/deps/react'
import { Button, Image, Popconfirm } from '@shared/deps/antd'
import { EyeOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons'
import { FormInstance, Schema } from '../index'
import uploadHandle from './config/upload-handle'
import { useSetState } from '@shared/deps/ahooks'
import Template from '@/components/template'

type UploadProps = {
	accept?: string
	singleMaxSize: number
	singleDocumentMaxSize: number
	allMaxSize: number
	maxNum: number
	multiple?: boolean
	title?: string
	addons?: {
		dataPath: string
	} & FormInstance
	schema?: Schema
	upName?: string
	value?: { name: string; size: number; src: string }[]
	disabled?: boolean
}

export default (props: UploadProps) => {
	const [loading, setLoading] = useState(false)
	const [visible, setVisible] = useState(false)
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
			setValueByPath: props.addons?.setValueByPath || (() => {})
		})
	}

	return (
		<ul className="upload-block">
			{props.value?.map((e, i) => {
				return (
					<li key={i}>
						<div className="image-block">
							<img src={e.src} alt={e.name} />
							<div className="image-mask">
								<EyeOutlined onClick={() => setVisible(true)} />
								<Template open={!props.disabled}>
									<Popconfirm title={`确认删除: ${e.name}`} onConfirm={() => onResetFile(i)}>
										<DeleteOutlined />
									</Popconfirm>
								</Template>

								<Image
									src={e.src}
									style={{ display: 'none' }}
									preview={{ visible, onVisibleChange: (e: boolean) => setVisible(e) }}
								/>
							</div>
						</div>
						<span className="image-name">{e.name}</span>
					</li>
				)
			})}
			{props.maxNum > (props.value?.length || 0) && (
				<li>
					<Button className="upload-btn" loading={loading} icon={<UploadOutlined />} onClick={onUpload}>
						{props.upName ? props.upName : `上传${props.schema?.title}`}
					</Button>
				</li>
			)}
		</ul>
	)
}
