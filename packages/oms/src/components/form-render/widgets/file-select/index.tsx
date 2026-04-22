import React, { useMemo, useRef } from '@shared/deps/react'
import { FCP, State } from './interface'
import { message, Modal, Popover, Space, Typography } from '@shared/deps/antd'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { formatFileSize } from '@shared/src/views/file-assistant/components/upload/util'
import { CloseCircleFilled, CloudUploadOutlined, DownOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import { getFileSelect } from './util'
import { MAX_SIZE, MAX_COUNT, RESULT } from './config'
import useStyle from 'antd/es/select/style'
import FileCenter, { RefAttributes } from '@shared/src/views/file-assistant/components/upload'
import Template from '@/components/template'
import FileView from '@oms/components/file-view'
import style from './style.module.scss'
import cx from 'classnames'
import _ from 'lodash'

const Index: React.FC<Partial<FCP>> = props => {
	const wrapperRef = useRef<HTMLDivElement>(null)
	const assistantRef = useRef<Partial<RefAttributes>>(null)
	const [wrapCSSVar, hashId] = useStyle('ant-select')
	const [messageApi, messageContext] = message.useMessage()
	const [state, setState] = useSetState<Partial<State>>({})

	const placeholder = useMemo(() => {
		const { title = '', placeholder } = props.schema ?? {}
		return (
			<span className={'ant-select-selection-placeholder'}>
				<span className={style.file_select_placeholder}>
					<Typography.Link>
						<CloudUploadOutlined />
					</Typography.Link>
					{placeholder || `请选择${title}`}
				</span>
			</span>
		)
	}, [props.schema])

	const fileViewShow = useMemo(() => {
		return Array.isArray(props.value) ? props.value.length > 0 : !!props.value
	}, [props.value])

	const content = useMemo(() => {
		const { accept, maxCount = MAX_COUNT, maxSize = MAX_SIZE, multiple } = props
		const maxFileSize = maxSize * 1024 * 1024
		return (
			<Space direction="vertical" style={{ rowGap: 8 }}>
				<Template open={!!accept}>
					<Typography.Text type="secondary">支持扩展名{accept}</Typography.Text>
				</Template>
				<Typography.Text type="secondary">单个文件大小不超过{formatFileSize(maxFileSize)}</Typography.Text>
				<Template open={multiple}>
					<Typography.Text type="secondary">最多上传{maxCount}个文件</Typography.Text>
				</Template>
			</Space>
		)
	}, [props.accept, props.maxCount, props.maxSize, props.multiple])

	const addonAfter = useMemo(() => {
		const { addonAfter: AddonAfter } = props
		return AddonAfter instanceof Function ? <AddonAfter /> : AddonAfter
	}, [props.addonAfter])

	const onClose = useMemoizedFn((key: React.Key) => {
		if (Array.isArray(props.value)) {
			const list = props.value.filter(item => (typeof key === 'number' ? item.id !== key : item.ossUrl !== key))
			props.onChange?.(list)
		}
	})

	const onClear = useMemoizedFn((e: React.MouseEvent) => {
		props.onChange?.(void 0)
		e.stopPropagation()
	})

	const onFileCenterSelect = useMemoizedFn(() => {
		assistantRef.current?.getSelectedRows?.().then(result => {
			const { value, multiple = false, maxCount = MAX_COUNT, onChange } = props
			if (multiple) {
				const valueCount = Array.isArray(value) ? value.length : 0
				const resultCount = result.length
				if (valueCount + resultCount > maxCount) {
					return messageApi.error(`最多上传${maxCount}个文件`)
				}
				if (Array.isArray(value) && Array.isArray(result)) {
					const files = _.uniqBy([...value, ...result], 'ossUrl')
					onChange?.(files)
				} else {
					onChange?.(result)
				}
			} else {
				onChange?.(result[0])
			}
			setState({ open: false })
		})
	})

	const onUpload = useMemoizedFn((e: React.MouseEvent) => {
		if (wrapperRef.current?.contains(e.target as Node)) {
			const {
				value,
				assistant,
				accept,
				multiple,
				maxCount = MAX_COUNT,
				maxSize = MAX_SIZE,
				result = RESULT.URL
			} = props
			if (assistant) {
				const rows = (value ? (Array.isArray(value) ? value : [value]) : []).filter(item => item.ossUrl)
				assistantRef.current?.setSelectedRows?.(rows)
				setState({ open: true })
			} else {
				const count = Array.isArray(value) ? value.length : 0
				const config = { accept, multiple, count, maxCount, maxSize, result }
				getFileSelect(config)
					.then(files => {
						if (multiple && Array.isArray(value)) {
							props.onChange?.([...value, ...files])
						} else {
							const [file] = files
							props.onChange?.(file)
						}
					})
					.catch(err => {
						if (React.isValidElement(err)) {
							messageApi.error(err)
						}
					})
			}
		}
		e.stopPropagation()
	})

	return wrapCSSVar(
		<div ref={wrapperRef} className={style.file_select_wrapper}>
			<div
				className={cx(
					{ 'ant-select-single': !props.multiple },
					{ 'ant-select-multiple': props.multiple },
					style.file_select,
					hashId,
					'ant-select ant-select-outlined ant-select-show-arrow'
				)}
				onClick={onUpload}
			>
				<div className="ant-select-selector">
					<span className="ant-select-selection-wrap">
						<Template open={fileViewShow} fillers={placeholder}>
							<FileView
								value={props.value}
								download={false}
								onClose={props.multiple ? onClose : void 0}
							/>
						</Template>
					</span>
				</div>
				<Template open={props.multiple}>
					<span
						className="ant-select-arrow"
						unselectable="on"
						aria-hidden="true"
						style={{ userSelect: 'none' }}
					>
						<DownOutlined />
					</span>
				</Template>
				<Template open={fileViewShow}>
					<span
						className="ant-select-clear"
						unselectable="on"
						aria-hidden="true"
						style={{ userSelect: 'none' }}
						onClick={onClear}
					>
						<CloseCircleFilled />
					</span>
				</Template>
			</div>
			<Template open={props.tooltip ?? true}>
				<Popover content={content}>
					<Typography.Text type="secondary">
						<QuestionCircleOutlined />
					</Typography.Text>
				</Popover>
			</Template>
			{addonAfter}
			{messageContext}
			<Modal
				open={state.open}
				title="文件库"
				width={1200}
				centered
				onCancel={() => setState({ open: false })}
				onOk={onFileCenterSelect}
			>
				<FileCenter
					ref={assistantRef}
					value={props.value}
					accept={props.accept}
					multiple={props.multiple}
					maxSize={props.maxSize || MAX_SIZE}
					style={{ height: 'calc(100vh - 184px)' }}
				/>
			</Modal>
		</div>
	)
}

export default React.memo(Index)
