import { useEffect, useState } from '@shared/deps/react'
import { Button, Image, Popconfirm, Space, Tooltip } from '@shared/deps/antd'
import { EyeOutlined, DeleteOutlined, DownloadOutlined, UploadOutlined } from '@ant-design/icons'
import { FormInstance, Schema } from '../index'
import uploadHandle from './config/upload-handle'
import { downLoadFileFromID, downloadFileFromUrl } from '@/utils/common'
import { customizeDownloadByFileIds } from '@/api/order-management/order/order-detail'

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
	description?: string
	disable?: boolean
	value?: { id?:number, name: string; size: number; src?: string }[]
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
			setValueByPath: props.addons?.setValueByPath || (() => {}),
			setValues: props.addons?.setValues || (() => {})
		})
	}
	const fileNameHandled = (str: string) => {
		return str
		return str && str.replace(/^(\w{10}).*(\.\w+)$/g, '$1***$2')
	}
	const fileName = (name: any) => (
		// <span style={{ cursor: 'pointer' }}>{`${name?.slice(0, 20)} ${name?.length > 20 ? '...' : ''}${name?.slice(
		// 	name?.lastIndexOf('.')
		// )}`}</span>
		<span style={{ cursor: 'pointer' }}>{`${name?.slice(0, 20)} ${name?.length > 20 ? '...' : ''}`}</span>
	)

	return (
		<ul className="upload-file">
			{!props?.disable && (
				<div className="upload-btn">
					<Space>
						<Button
							loading={loading}
							disabled={props.maxNum <= (props.value?.length || 0)}
							icon={<UploadOutlined />}
							onClick={onUpload}
						>
							{props.upName ? props.upName : `上传${props.schema?.title}`}
						</Button>
						{props?.description && <span>{props?.description}</span>}
					</Space>
				</div>
			)}
			{props.value?.map((e, i) => {
				return (
					<li
						key={i}
						className="file-item"
					>
						<span>
							{e?.name?.lastIndexOf('.') === -1 ? (
								<span>{e?.name} </span>
							) : e?.name?.length > 20 ? (
								<Tooltip title={e.name} color="white" styles={{ body: { color: '#333' } }}>
									{fileName(fileNameHandled(e.name))}
								</Tooltip>
							) : (
								<>{fileName(fileNameHandled(e.name))}</>
							)}
						</span>
						{props?.disable ? (
							<div onClick={() => 
								downLoadFileFromID({ fileIds: [e.id], fileType: 'customized_file' }, e.name, customizeDownloadByFileIds)
							}>
								<DownloadOutlined />
							</div>
						) : (
							<Popconfirm title={`确认删除: ${e.name}`} onConfirm={() => onResetFile(i)}>
								<DeleteOutlined />
							</Popconfirm>
						)}
					</li>
				)
			})}
		</ul>
	)
}
