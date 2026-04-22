import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { Badge, message, Modal, Popconfirm, Space, Table, Typography } from '@shared/deps/antd'
import { FCP } from './interface'
import { useBoolean, useMemoizedFn } from '@shared/deps/ahooks'
import { CloudUploadOutlined, columns, STATUS } from './config'
import { getFileExtension } from '../../../../../utils'
import { getFileFingerprint, getFileMap } from '../util'
import { OssChunkUpload } from '../interface'
import { ACTION, FileStorageManager } from '@/views/file-assistant'
import Drawer from '@/components/drawer'
import FileUploadManager from './upload-manager'
import Template from '@/components/template'
import style from './style.module.scss'
import _ from '@shared/deps/lodash'

const getFileSelect = async (accept: string) => {
	const input = document.createElement('input')
	input.type = 'file'
	input.accept = accept
	input.click()
	return await new Promise<File>((resolve, reject) => {
		input.onchange = async () => {
			const [file] = Array.from(input.files || [])
			resolve(file)
		}
	})
}

const Index: React.FC<Partial<FCP>> = props => {
	const managerRef = useRef(FileUploadManager.getInstance())
	const storage = new FileStorageManager(ACTION.UPLOAD)
	const [messageApi, messageContext] = message.useMessage()
	const [modalApi, modalContext] = Modal.useModal()
	const [open, { setTrue, setFalse }] = useBoolean(false)
	const [records, setRecords] = useState<Partial<OssChunkUpload>[]>([])

	const title = useMemo(() => {
		const total = records.length
		return (
			<Typography.Text>
				文件上传进度
				<Typography.Link>({total})</Typography.Link>
			</Typography.Text>
		)
	}, [records.length])

	const actions = useMemoizedFn((record: Partial<OssChunkUpload>) => {
		const { id = '', name = '', status = STATUS.WAIT, fileMap } = record

		const onPause = useMemoizedFn(() => {
			managerRef.current.setPauseById(id)
		})

		const onContinue = useMemoizedFn(async () => {
			const handle = await storage.get(id)
			if (handle) {
				managerRef.current.setResumeById(id)
			} else {
				const fileExtension = getFileExtension(name).toLocaleLowerCase()
				modalApi.confirm({
					title: '提示',
					content: '文件资源丢失、请重新选择',
					onOk: () => {
						getFileSelect(`.${fileExtension}`).then(async file => {
							const fileId = await getFileFingerprint(file)
							const fileMap = getFileMap(file)
							if (fileId === id) {
								managerRef.current.setRecordById(id, { fileMap })
								managerRef.current.setResumeById(id)
							} else {
								messageApi.error('文件指纹不一致、请重新选择')
							}
						})
					}
				})
			}
		})
		const onRemove = useMemoizedFn(() => {
			managerRef.current.setRemoveById(id)
		})
		return (
			<Space>
				<Template open={[STATUS.WAIT, STATUS.UPLOAD].includes(status)}>
					<Typography.Link type="warning" onClick={onPause}>
						暂停
					</Typography.Link>
				</Template>
				<Template open={[STATUS.PAUSE, STATUS.FAIL].includes(status)}>
					<Typography.Link onClick={onContinue}>
						{status === STATUS.FAIL ? '重试' : '继续上传'}
					</Typography.Link>
				</Template>
				<Template open={status !== STATUS.DONE}>
					<Popconfirm title={'请确定取消上传'} onConfirm={onRemove}>
						<Typography.Link type="danger">取消</Typography.Link>
					</Popconfirm>
				</Template>
			</Space>
		)
	})

	const columnsMerge = useMemo(() => {
		return columns({ actions })
	}, [])

	const init = useMemoizedFn(() => {
		const { onComplete } = props
		const unsubscribe = managerRef.current.subscribe({
			onChange: _.throttle(setRecords, 1000),
			onComplete: onComplete ? _.debounce(onComplete, 1000) : void 0
		})
		return () => {
			unsubscribe()
		}
	})

	useEffect(init, [])

	return (
		<>
			{messageContext}
			{modalContext}
			<Badge className={style.progress} count={records.length} onClick={setTrue}>
				<CloudUploadOutlined />
			</Badge>
			<Drawer title={title} open={open} width={800} footer={false} onClose={setFalse}>
				<Table
					rowKey={'id'}
					columns={columnsMerge}
					dataSource={records}
					pagination={{
						defaultPageSize: 20,
						showSizeChanger: true,
						showQuickJumper: true,
						showTotal: total => `共 ${total} 条记录`
					}}
				/>
			</Drawer>
		</>
	)
}

export default React.memo(Index)
