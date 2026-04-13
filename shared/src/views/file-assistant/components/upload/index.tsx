import {
	Button,
	Dropdown,
	Form,
	Input,
	message,
	Modal,
	Select,
	Space,
	Spin,
	Table,
	Tag,
	Typography
} from '@shared/deps/antd'
import { EllipsisOutlined, LeftOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons'
import React, { useCallback, useEffect, useImperativeHandle, useMemo, useRef } from '@shared/deps/react'
import { Columns, FCP, OssFileColumn, RefAttributes, State } from './interface'
import Template from '@/components/template'
import { useBoolean, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import Title from '@/components/title-bar'
import { batchUpdateFile, createFolder, delFileOrFolder, getFileCenterList, myFolderList } from '@/api/file-assistant'
import FolderOverlay from './folder-overlay'
import { FolderOpenTwoTone, MAC_COUNT_SIZE, MAX_SIZE, columns } from './config'
import { pagination } from '@/const'
import style from './style.module.scss'
import ScrollBar from '@/components/scroll-bar'
import Progress from './progress'
import { TableRowSelection } from 'antd/es/table/interface'
import { getFileExtension } from '../../../../../../packages/oms/src/components/form-render/widgets/file-select/util'
import { format, MAX_PREVIEW_SIZE } from '../../../../../../packages/oms/src/components/file-preview/config'
import { getFileRepeat, getFileUploadInfo, getOssUploadInfo } from './util'
import FilePreview from '@/oms/src/components/file-preview'
import FileUploadManager from './progress/upload-manager'
import _ from 'lodash'

const Index = React.forwardRef<Partial<RefAttributes>, Partial<FCP>>((props, ref) => {
	const scrollRef = useRef<HTMLDivElement>(null)
	const fileUploadManagerRef = useRef(FileUploadManager.getInstance())
	const [form] = Form.useForm()
	const [modalApi, modalContext] = Modal.useModal()
	const [messageApi, messageContext] = message.useMessage()
	const [state, setState] = useSetState<Partial<State>>({ id: 0, pagination })
	const options = useMemo(() => {
		return [{ id: 0, name: '文件库' }, ...(state.folders ?? [])]
	}, [state.folders])

	const CURRENT_SELECTED_KEYS = useMemo(() => {
		const { id = 0, selectedRowKeys } = state
		return selectedRowKeys?.[id]
	}, [state.id, state.selectedRowKeys])

	const onBatchDelete = useMemoizedFn((ossUrlList: React.Key[] = []) => {
		modalApi.confirm({
			title: '删除文件',
			content: (
				<Typography.Text>
					请确认要删除所选择的文件，
					<Typography.Text type="danger">删除后无法恢复</Typography.Text>
				</Typography.Text>
			),
			onOk: () => {
				return new Promise<void>((resolve, reject) => {
					const {
						id = 0,
						records = [],
						pagination = { page: 1, size: 20 },
						selectedRowKeys,
						selectedRows
					} = state
					const fileIdList = ossUrlList.map(url => {
						const { id } = records?.find(item => item.ossUrl === url)!
						return id
					})
					const params = { fileIdList }
					delFileOrFolder(params)
						.then(() => {
							const page =
								records.length - ossUrlList.length === 0
									? Math.max(1, pagination?.page - 1)
									: pagination?.page
							messageApi.success('删除成功')
							setState({ loading: true })
							onPaginationChange(page, pagination.size).then(() => {
								const keys = selectedRowKeys?.[id]?.filter(key => !ossUrlList.includes(key))
								const rows = selectedRows?.[id]?.filter(row => {
									const { ossUrl = '' } = row
									return !ossUrlList.includes(ossUrl)
								})
								setState({
									selectedRowKeys: { ...selectedRowKeys, [id]: keys },
									selectedRows: { ...selectedRows, [id]: rows },
									loading: false
								})
							})
							resolve()
						})
						.catch(reject)
				})
			}
		})
	})

	const onBatchDropDown = useMemoizedFn((ossUrlList: React.Key[] = []) => {
		modalApi.confirm({
			title: '移动文件',
			content: (
				<Form form={form}>
					<Form.Item name="folderId" label="选择文件夹" rules={[{ required: true, message: '请选择文件夹' }]}>
						<Select
							placeholder="请选择文件夹"
							options={options}
							allowClear
							fieldNames={{ label: 'name', value: 'id' }}
						/>
					</Form.Item>
				</Form>
			),
			onOk: () => {
				return new Promise<void>((resolve, reject) => {
					form.validateFields()
						.then(({ folderId }) => {
							const { records = [], pagination = { page: 1, size: 20 } } = state
							const params = ossUrlList.map(url => {
								const { id } = records?.find(item => item.ossUrl === url)!
								return { id, folderId }
							})
							batchUpdateFile(params)
								.then(() => {
									form.resetFields()
									const page =
										records.length - ossUrlList.length === 0
											? Math.max(1, pagination?.page - 1)
											: pagination?.page
									messageApi.success('移动成功')
									onPaginationChange(page, pagination.size).then(() => {
										setState({ selectedRowKeys: [], selectedRows: [], loading: false })
									})
									resolve()
								})
								.catch(reject)
						})
						.catch(reject)
				})
			}
		})
	})

	const onContainerTransition = useMemoizedFn(() => {
		return new Promise<void>(resolve => {
			scrollRef.current
				?.animate(
					[
						{ transform: 'translateX(0px)', opacity: 1 },
						{ transform: 'translateX(-30px)', opacity: 0 }
					],
					{
						duration: 300,
						fill: 'forwards'
					}
				)
				.finished.then(() => {
					scrollRef.current?.animate(
						[
							{ transform: 'translateX(30px)', opacity: 0 },
							{ transform: 'translateX(0px)', opacity: 1 }
						],
						{
							duration: 300,
							fill: 'forwards'
						}
					)
					resolve()
				})
		})
	})

	const onFolderLink = useMemoizedFn((e: React.MouseEvent, record: Partial<Columns>) => {
		if (scrollRef.current?.contains(e.target as HTMLElement)) {
			onContainerTransition().then(() => {
				const { id, name } = record
				const pagination = { page: 1, size: state.pagination?.size ?? 20 }
				const params = {
					folderId: id,
					...pagination
				}
				setState({ id, name, loading: true, pagination })
				onQueryFiles(params)
					.then(({ records, total }) => {
						setState({ records, total, loading: false })
					})
					.catch(() => {
						setState({ loading: false })
					})
			})
		}
	})

	const onBack = useMemoizedFn(() => {
		onContainerTransition().then(() => {
			const pagination = { page: 1, size: state.pagination?.size ?? 20 }
			const params = {
				folderId: 0,
				...pagination
			}
			setState({ id: 0, name: void 0, loading: true, pagination })
			onQueryFiles(params)
				.then(({ records, total }) => {
					setState({ records, total, loading: false })
				})
				.catch(() => {
					setState({ loading: false })
				})
		})
	})

	const onFolderCreate = useMemoizedFn(() => {
		modalApi.confirm({
			title: '新建文件夹',
			width: 500,
			content: (
				<Form form={form}>
					<Form.Item
						name={'name'}
						label={'文件夹名称'}
						rules={[
							{ required: true, message: '请输入文件夹名称' },
							{ max: 25, message: '文件夹名称不能超过25个字符' },
							{ pattern: /^[a-zA-Z0-9\u4e00-\u9fa5]+$/, message: '文件夹名称只能包含字母、数字和中文' }
						]}
					>
						<Input placeholder="请输入文件夹名称" maxLength={128} />
					</Form.Item>
				</Form>
			),
			onCancel: () => {
				form.resetFields()
			},
			onOk: () => {
				return new Promise<void>((resolve, reject) => {
					form.validateFields()
						.then(formData => {
							createFolder(formData)
								.then(() => {
									form.resetFields()
									messageApi.success('创建成功')
									onFolderChange()
									resolve()
								})
								.catch(reject)
						})
						.catch(reject)
				})
			}
		})
	})

	const actions = useCallback(
		(record: Partial<Columns>) => {
			const { name, ossUrl = '', size = 0 } = record
			const [open, { setTrue, setFalse }] = useBoolean(false)
			const preview = useMemo(() => {
				const fileExtension = getFileExtension(ossUrl).toLocaleLowerCase()
				const list = Object.entries(format)
				return size <= MAX_PREVIEW_SIZE && list.some(([key, value]) => value.includes(fileExtension))
			}, [size, ossUrl])
			return (
				<Space>
					<Typography.Link onClick={() => onBatchDropDown([ossUrl])}>移动</Typography.Link>
					<Template open={preview}>
						<Typography.Link onClick={setTrue}>查看</Typography.Link>
						<FilePreview open={open} fileName={name} ossUrl={ossUrl} size={size} onCancel={setFalse} />
					</Template>
					<Typography.Text
						type="danger"
						style={{ cursor: 'pointer' }}
						onClick={() => onBatchDelete([ossUrl])}
					>
						删除
					</Typography.Text>
				</Space>
			)
		},
		[state.folders]
	)

	const columnsMerge = useMemo(() => columns({ actions }), [])

	const rowSelection: TableRowSelection<Partial<Columns>> = useMemo(() => {
		const { id = 0, selectedRowKeys, selectedRows } = state
		const { accept, multiple, maxSize = MAX_SIZE } = props
		const fileTypeList = accept?.replaceAll('.', '').toLocaleUpperCase().split(',')
		return {
			type: multiple === void 0 && ref !== null ? 'radio' : 'checkbox',
			selectedRowKeys: selectedRowKeys?.[id],
			getCheckboxProps(record) {
				const { name = '', size = 0 } = record
				const fileType = getFileExtension(name)
				const typeError = fileTypeList?.length
					? !fileTypeList?.some(type => type === fileType.toLocaleUpperCase())
					: false
				return {
					disabled: size > maxSize * 1024 * 1024 || typeError
				}
			},
			onChange: (keys, rows) => {
				setState({
					selectedRowKeys: { ...selectedRowKeys, [id]: keys },
					selectedRows: { ...selectedRows, [id]: rows }
				})
			}
		}
	}, [state.id, state.selectedRowKeys])

	const onQueryFolders = useMemoizedFn(() => {
		return new Promise<State['folders']>((resolve, reject) => {
			setState({ loading: true })
			myFolderList({})
				.then(({ data }) => resolve(data))
				.catch(reject)
		})
	})

	const onQueryFiles = useMemoizedFn((value: object) => {
		return new Promise<Pick<State, 'records' | 'total'>>((resolve, reject) => {
			const params = {
				folderId: state.id,
				...value
			}
			getFileCenterList(params)
				.then(({ data }) => resolve({ records: data?.records, total: data?.total }))
				.catch(reject)
		})
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		return new Promise<Partial<Columns>[]>((resolve, reject) => {
			const pagination = { page: state.pagination?.size === size ? page : 1, size }
			setState({ pagination, loading: true })
			onQueryFiles(pagination)
				.then(({ records, total }) => {
					setState({ records, total, pagination, loading: false })
					resolve(records)
				})
				.catch(reject)
		})
	})

	const onFolderChange = useMemoizedFn(() => {
		onQueryFolders().then(folders => {
			setState({ folders, loading: false })
		})
	})

	const onUpload = useMemoizedFn(() => {
		const { id = 0, queue = [] } = state
		getFileUploadInfo().then(records => {
			const repeat = getFileRepeat(records, queue)
			if (repeat.length) {
				modalApi.info({
					title: '提示',
					content: (
						<Space direction="vertical" style={{ width: '100%' }}>
							<Typography.Text>以下文件内容重复或已存在于上传队列中、将自动剔除</Typography.Text>
							<Space direction="vertical" size={8} style={{ width: '100%' }}>
								{repeat.map((name, index) => {
									return (
										<Tag
											key={index}
											style={{
												maxWidth: '100%',
												marginRight: 'auto',
												overflow: 'hidden',
												textOverflow: 'ellipsis',
												whiteSpace: 'nowrap'
											}}
										>
											{name}
										</Tag>
									)
								})}
							</Space>
						</Space>
					)
				})
			}
			const data = _.unionWith(_.unionBy(records, 'id'), ({ id = '' }) => queue.includes(id))
			if (data.length + queue.length > MAC_COUNT_SIZE) {
				messageApi.error(`上传队列数量超过最大${MAC_COUNT_SIZE}限制`)
			} else {
				const records = data.map(async item => {
					const { name = '' } = item
					const { ossKey, uploadId } = await getOssUploadInfo(id, name)
					return { ...item, ossKey, uploadId }
				})
				setState({ submit: true })
				Promise.all(records)
					.then(data => {
						fileUploadManagerRef.current.create(data)
					})
					.finally(() => setState({ submit: false }))
			}
		})
	})

	const setSelectedRows = useMemoizedFn((rows: Partial<OssFileColumn>[]) => {
		const { id = 0, selectedRowKeys, selectedRows } = state
		const keys = rows.map(item => item.ossUrl ?? '')
		setState({ selectedRowKeys: { ...selectedRowKeys, [id]: keys }, selectedRows: { ...selectedRows, [id]: rows } })
	})

	const getSelectedRows = useMemoizedFn(() => {
		return new Promise<Partial<OssFileColumn>[]>(resolve => {
			const { selectedRows = {} } = state
			const records = Object.values(selectedRows)?.flatMap((item = []) => {
				return item.map(record => {
					const { name = '', size, ossUrl } = record
					const fileType = getFileExtension(name)
					return { fileName: name, fileType, size, ossUrl }
				})
			})
			if (records?.length) {
				resolve(records)
			} else {
				messageApi.error('请选择文件')
			}
		})
	})

	const onComplete = useMemoizedFn(() => {
		const { size = pagination.size } = state.pagination ?? {}
		onPaginationChange(1, size)
	})

	const init = useMemoizedFn(() => {
		const onQueueChange = _.throttle((queue: string[]) => setState({ queue }), 1000)
		const unsubscribe = fileUploadManagerRef.current.subscribe({ onQueueChange })
		Promise.all([onQueryFolders(), onQueryFiles(pagination)])
			.then(([folders, { records, total }]) => {
				const { value } = props
				const { id = 0, selectedRowKeys, selectedRows } = state
				const urls = (value ? (Array.isArray(value) ? value : [value]) : []).map(item => item.ossUrl)
				const rows = records?.filter(item => urls.includes(item.ossUrl))
				const keys = selectedRows?.[id]?.map(item => item.ossUrl ?? '')
				setState({
					folders,
					records,
					total,
					loading: false,
					selectedRows: { ...selectedRows, [id]: rows },
					selectedRowKeys: { ...selectedRowKeys, [id]: keys }
				})
			})
			.catch(() => {
				setState({ loading: false })
			})
		return () => {
			unsubscribe()
		}
	})

	useImperativeHandle(ref, () => ({ setSelectedRows, getSelectedRows }))

	useEffect(init, [])

	return (
		<Spin spinning={state.loading}>
			<ScrollBar ref={scrollRef} style={props.style}>
				<Template
					open={state.id === 0}
					fillers={
						<Typography.Text type="secondary" onClick={onBack}>
							<Space className={style.folder_back}>
								<LeftOutlined />
								返回上一级
							</Space>
						</Typography.Text>
					}
				>
					<Title label={'我的文件夹'} />
					<div className={style.folder}>
						{state.folders?.map((item, index) => {
							return (
								<div className={style.folder_item} key={index}>
									<div className={style.folder_item_icon} onClick={e => onFolderLink(e, item)}>
										<FolderOpenTwoTone style={{ fontSize: 20 }} />
										<Dropdown
											popupRender={() => (
												<FolderOverlay
													id={item.id}
													name={item.name}
													onUpdate={onFolderChange}
												/>
											)}
										>
											<Typography.Link className={style.folder_item_icon_more}>
												<EllipsisOutlined />
											</Typography.Link>
										</Dropdown>
									</div>
									<Typography.Text
										className={style.folder_item_name}
										type="secondary"
										style={{ textAlign: 'center' }}
									>
										{item.name}
									</Typography.Text>
								</div>
							)
						})}
						<div className={style.folder_create} onClick={onFolderCreate}>
							<Button type="link" icon={<PlusOutlined />} />
							<Typography.Link>新建文件夹</Typography.Link>
						</div>
					</div>
				</Template>
				<Title label={'我的文件'} />
				<Space direction="vertical" size={16} style={{ maxWidth: '100%' }}>
					<div style={{ display: 'flex', gap: 16 }}>
						<Button type="primary" loading={state.submit} icon={<UploadOutlined />} onClick={onUpload}>
							上传文件
						</Button>
						<div
							style={{
								flexGrow: 1,
								display: 'flex',
								justifyContent: 'space-between',
								alignItems: 'center'
							}}
						>
							<Template open={!!CURRENT_SELECTED_KEYS?.length}>
								<Space size={16}>
									<Button type="primary" onClick={() => onBatchDropDown(CURRENT_SELECTED_KEYS)}>
										批量移动
									</Button>
									<Button danger onClick={() => onBatchDelete(CURRENT_SELECTED_KEYS)}>
										批量删除
									</Button>
								</Space>
								<Typography.Text>
									已选择 <Typography.Link>{CURRENT_SELECTED_KEYS?.length}</Typography.Link> 项
								</Typography.Text>
							</Template>
						</div>
					</div>
					<Table
						rowKey={'ossUrl'}
						rowSelection={rowSelection}
						columns={columnsMerge}
						dataSource={state.records}
						pagination={{
							current: state.pagination?.page,
							pageSize: state.pagination?.size,
							total: state.total,
							showQuickJumper: true,
							showSizeChanger: true,
							showTotal: total => `共 ${total} 条`,
							onChange: onPaginationChange
						}}
					/>
				</Space>
			</ScrollBar>
			<Progress id={state.id} onComplete={onComplete} />
			{modalContext}
			{messageContext}
		</Spin>
	)
})

export { MAX_SIZE }

export type { RefAttributes }

export default React.memo(Index)
