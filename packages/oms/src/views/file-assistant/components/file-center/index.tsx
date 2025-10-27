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
	Typography
} from '@shared/deps/antd'
import { EllipsisOutlined, FolderOpenTwoTone, LeftOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons'
import React, { useCallback, useEffect, useImperativeHandle, useMemo, useRef } from '@shared/deps/react'
import { Columns, FCP, FileProps, RefAttributes, State } from './interface'
import Template from '@/components/template'
import { useBoolean, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import Title from '@/components/title-bar'
import { batchUpdateFile, createFolder, delFileOrFolder, getFileCenterList, myFolderList } from '@/api/file-assistant'
import FolderOverlay from './folder-overlay'
import { columns } from './config'
import { pagination } from '@/const'
import style from './style.module.scss'
import ScrollBar from '@/components/scroll-bar'
import Progress from './progress'
import { TableRowSelection } from 'antd/es/table/interface'
import theme from '@/assets/style/theme'
import FileUploadManager from './progress/upload-manager'
import { getFileExtension } from '@/components/form-render/components/file-select/util'
import FilePreview from '@/components/file-preview'
import { format, MAX_PREVIEW_SIZE } from '@/components/file-preview/config'

const Index = React.forwardRef<Partial<RefAttributes>, Partial<FCP>>((props, ref) => {
	const scrollRef = useRef<HTMLDivElement>(null)
	const managerRef = useRef(FileUploadManager.getInstance())
	const [form] = Form.useForm()
	const [modalApi, modalContext] = Modal.useModal()
	const [messageApi, messageContext] = message.useMessage()
	const [state, setState] = useSetState<Partial<State>>({ id: 0, pagination })
	const options = useMemo(() => {
		return [{ id: 0, name: '文件库' }, ...(state.folders ?? [])]
	}, [state.folders])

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
					const { records = [], pagination = { page: 1, size: 20 } } = state
					const fileIdList = ossUrlList.map(url => {
						const { id } = state.records?.find(item => item.ossUrl === url)!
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
								const selectedRowKeys = state.selectedRowKeys?.filter(key => !ossUrlList.includes(key))
								const selectedRows = state.selectedRows?.filter(row => {
									const { ossUrl = '' } = row
									return !ossUrlList.includes(ossUrl)
								})
								setState({ selectedRowKeys, selectedRows, loading: false })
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
					<Form.Item name="folderId" label="选择文件夹" required>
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
					form.validateFields().then(({ folderId }) => {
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
						<FilePreview open={open} name={name} src={ossUrl} onCancel={setFalse} />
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
		const { accept, multiple, maxSize = 1024 * 100 } = props
		const fileTypeList = accept?.replaceAll('.', '').toLocaleUpperCase().split(',')
		return {
			type: multiple === void 0 && ref !== null ? 'radio' : 'checkbox',
			selectedRowKeys: state.selectedRowKeys,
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
			onChange: (selectedRowKeys, selectedRows) => {
				setState({ selectedRowKeys, selectedRows })
			}
		}
	}, [state.selectedRowKeys])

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

	const onRowClick = useMemoizedFn((record: Partial<Columns>) => {
		const { accept = '', maxSize = 0, multiple } = props
		const { name, size = 0, ossUrl = '' } = record
		const fileTypeList = accept.replaceAll('.', '').toLocaleUpperCase().split(',')
		if (size > maxSize * 1024 * 1024) {
			return
		}
		if (fileTypeList.length && !fileTypeList?.some(type => type === name?.split('.').pop()?.toLocaleUpperCase())) {
			return
		}

		if (multiple) {
			if (state.selectedRowKeys?.includes(ossUrl)) {
				const selectedRowKeys = state.selectedRowKeys.filter(item => item !== ossUrl)
				const selectedRows = state.selectedRows?.filter(item => item.ossUrl !== ossUrl)
				setState({ selectedRowKeys, selectedRows })
			} else {
				const selectedRowKeys = [...(state.selectedRowKeys ?? []), ossUrl]
				const selectedRows = [...(state.selectedRows ?? []), record]
				setState({ selectedRowKeys, selectedRows })
			}
		} else {
			if (state.selectedRowKeys?.includes(ossUrl)) {
				setState({ selectedRowKeys: [], selectedRows: [] })
			} else {
				setState({ selectedRowKeys: [ossUrl], selectedRows: [record] })
			}
		}
	})

	const onUpload = useMemoizedFn(() => {
		const input = document.createElement('input')
		input.type = 'file'
		input.multiple = true
		input.hidden = true
		input.onchange = e => {
			const { files } = (e.target ?? {}) as HTMLInputElement
			managerRef.current.addFiles(files, state.id)
			input.remove()
		}
		input.click()
		document.body.appendChild(input)
	})

	const setSelectedRows = useMemoizedFn((rows: Partial<FileProps>[]) => {
		const selectedRowKeys = rows.map(item => item.ossUrl ?? '')
		setState({ selectedRowKeys, selectedRows: rows })
	})

	const getSelectedRows = useMemoizedFn(() => {
		return new Promise<Partial<FileProps>[]>(resolve => {
			const { selectedRows = [] } = state
			const records = selectedRows?.map(item => {
				const { name = '', size, ossUrl } = item
				const fileType = getFileExtension(name)
				return { fileName: name, fileType, size, ossUrl }
			})
			if (records.length) {
				resolve(records)
			} else {
				messageApi.error('请选择文件')
			}
		})
	})

	const onUpdate = useMemoizedFn((ossUrl: string) => {
		onPaginationChange(1, pagination.size).then(records => {
			if (!records?.some(item => item.ossUrl === ossUrl)) {
				onUpdate(ossUrl)
			}
		})
	})

	const init = useMemoizedFn(() => {
		Promise.all([onQueryFolders(), onQueryFiles(pagination)])
			.then(([folders, { records, total }]) => {
				const { value } = props
				const keys = (value ? (Array.isArray(value) ? value : [value]) : []).map(item => item.ossUrl)
				const selectedRows = records?.filter(item => keys.includes(item.ossUrl))
				const selectedRowKeys = selectedRows?.map(item => item.ossUrl ?? '')
				setState({ folders, records, total, loading: false, selectedRows, selectedRowKeys })
			})
			.catch(() => {
				setState({ loading: false })
			})
	})

	useImperativeHandle(ref, () => ({ setSelectedRows, getSelectedRows }))

	useEffect(init, [])

	return (
		<Spin spinning={state.loading}>
			<ScrollBar ref={scrollRef}>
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
										<FolderOpenTwoTone
											twoToneColor={theme.token?.colorPrimary}
											style={{ fontSize: 20 }}
										/>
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
				<Space direction="vertical" size={16}>
					<Template
						open={!!state.selectedRowKeys?.length}
						fillers={
							<Button type="primary" icon={<UploadOutlined />} onClick={onUpload}>
								上传文件
							</Button>
						}
					>
						<div style={{ display: 'flex', justifyContent: 'space-between', alignContent: 'center' }}>
							<Space size={16}>
								<Button type="primary" onClick={() => onBatchDropDown(state.selectedRowKeys)}>
									批量移动
								</Button>
								<Button danger onClick={() => onBatchDelete(state.selectedRowKeys)}>
									批量删除
								</Button>
							</Space>
							<Typography.Text>
								已选择 <Typography.Link>{state.selectedRowKeys?.length}</Typography.Link> 项
							</Typography.Text>
						</div>
					</Template>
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
						onRow={record => {
							return {
								onClick: () => onRowClick(record)
							}
						}}
					/>
				</Space>
			</ScrollBar>
			<Progress id={state.id} onUpdate={onUpdate} />
			{modalContext}
			{messageContext}
		</Spin>
	)
})

export type { RefAttributes }

export default React.memo(Index)
