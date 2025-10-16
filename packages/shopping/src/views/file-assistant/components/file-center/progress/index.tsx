import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { FloatButton, message, Modal, Popconfirm, Space, Table, Typography } from '@shared/deps/antd'
import { CloudUploadOutlined } from '@ant-design/icons'
import { FCP } from './interface'
import { useBoolean, useMemoizedFn } from '@shared/deps/ahooks'
import { columns, STATUS } from './config'
import { getChunks, getFileFingerprint } from './upload-manager/utils'
import Drawer from '@/components/drawer'
import FileUploadManager, { Columns } from './upload-manager'
import Template from '@/components/template'
import _ from '@shared/deps/lodash'

const Index: React.FC<Partial<FCP>> = props => {
	const managerRef = useRef(FileUploadManager.getInstance())
	const [open, { setTrue, setFalse }] = useBoolean(false)
	const [records, setRecords] = useState<Partial<Columns>[]>([])

	const actions = useMemoizedFn((record: Partial<Columns>) => {
		const { id = '', status = STATUS.WAIT, size = 0, chunks = [] } = record
		const [messageApi, messageContext] = message.useMessage()
		const [modalApi, modalContext] = Modal.useModal()

		const onPause = useMemoizedFn(() => {
			managerRef.current.setPauseById(id)
		})

		const onFileSelect = useMemoizedFn(() => {
			return new Promise<File>(resolve => {
				const input = document.createElement('input')
				input.type = 'file'
				input.multiple = true
				input.hidden = true
				input.onchange = e => {
					const { files } = (e.target ?? {}) as HTMLInputElement
					const [file] = Array.from(files ?? [])
					input.remove()
					resolve(file)
				}
				input.click()
			})
		})

		const onContinue = useMemoizedFn(() => {
			if (chunks.some(chunk => chunk.blob.size === 0)) {
				modalApi.confirm({
					title: '提示',
					content: '文件资源丢失，请重新选择相同文件继续上传',
					onOk: () => {
						onFileSelect().then(file => {
							getFileFingerprint(file).then(fileId => {
								if (fileId !== id) {
									messageApi.warning('文件指纹不一致，请重新选择相同文件')
								} else {
									const files = getChunks(file)
									const list = chunks.map((chunk, index) => {
										return {
											...chunk,
											blob: files[index].blob
										}
									})
									managerRef.current.setRecordById(id, { chunks: list })
									managerRef.current.setContinueById(id)
								}
							})
						})
					}
				})
			} else {
				managerRef.current.setContinueById(id)
			}
		})
		const onDelete = useMemoizedFn(() => {
			managerRef.current.setDeleteById(id)
		})
		return (
			<Space>
				{messageContext}
				{modalContext}
				<Template open={[STATUS.WAIT, STATUS.UPLOAD].includes(status)}>
					<Typography.Link onClick={onPause}>暂停</Typography.Link>
				</Template>
				<Template open={[STATUS.PAUSE, STATUS.FAIL].includes(status)}>
					<Typography.Link onClick={onContinue}>
						{status === STATUS.FAIL ? '重试' : '继续上传'}
					</Typography.Link>
				</Template>
				<Template open={status !== STATUS.DONE}>
					<Popconfirm title={'请确定取消上传'} onConfirm={onDelete}>
						<Typography.Text type="danger" style={{ cursor: 'pointer' }}>
							取消
						</Typography.Text>
					</Popconfirm>
				</Template>
			</Space>
		)
	})

	const columnsMerge = useMemo(() => {
		return columns({ actions })
	}, [])

	const init = useMemoizedFn(() => {
		const { onUpdate } = props

		const unsubscribe = managerRef.current.subscribe({ setRecords, onUpdate })
		return () => {
			unsubscribe()
		}
	})

	useEffect(init, [])

	return (
		<>
			<FloatButton
				type="primary"
				icon={<CloudUploadOutlined />}
				badge={{ count: records.length }}
				onClick={setTrue}
			/>
			<Drawer title="文件上传进度" open={open} width={800} footer={false} onClose={setFalse}>
				<Table rowKey={'id'} columns={columnsMerge} dataSource={records} pagination={false} />
			</Drawer>
		</>
	)
}

export default React.memo(Index)
