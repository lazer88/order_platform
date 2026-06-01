import React, { ChangeEvent, useEffect } from '@shared/deps/react'
import style from './style.module.scss'
import { Button, Input, Modal, Popover, Space, Table, Typography, message } from '@shared/deps/antd'
import { cx } from '@shared/deps'
import { storageKey } from '@/const'
import { useLocalStorageState, useSetState } from '@shared/deps/ahooks'
import Template from '@/components/template'
import { CloseOutlined, DownloadOutlined, UploadOutlined } from '@ant-design/icons'
import {
	getFileType,
	getUploadTemplateHandler,
	onCountdownTask,
} from './utils'
import { getListById, setImportText, setUploadFile } from '@/api/commodity/batch'
// import { failCommodityColumns } from './config'
import _ from '@shared/deps/lodash'
import { Countdown, Results } from '../../interface'

interface Props {
    onImportResults: (data: any) => void
    ids: string[]
}
interface State {
    file: File | null
	templateDownload: {
		loading: boolean
		disabled: boolean
	}
	confirmUpload: {
		loading: boolean
	}
	textImport: {
		value: string
		loading: boolean
	}
}
const Index: React.FC<Props> = ({onImportResults, ids}) => {
	const [state, setState] = useSetState<Partial<State>>({
		file: null,
		templateDownload: { loading: false, disabled: false },
		textImport: {
			value: '',
			loading: false
		},
	})
	const [countdown, setCountdown] = useLocalStorageState<Countdown | undefined>(storageKey('shopping-download-commodity-tamplate-countdown'))
    const ADD_INDEX = <T extends object>(list?: readonly Partial<T>[]) => {
        return list?.map((item, index) => _.assign(item, { index }))
    }
	// 下载模版
	const onDownload = () => {
		setState({ templateDownload: { loading: true, disabled: false } })
		getUploadTemplateHandler().then(() => {
			const timeStart = Date.now()
			const timeEnd = timeStart + 1000 * 60
			const countdown = { timeStart, timeEnd }
			setState({ templateDownload: { loading: false, disabled: true } })
			setCountdown(countdown)
			onCountdownTask(countdown, setCountdown).then(() => {
				setCountdown(void 0)
				setState({ templateDownload: { loading: false, disabled: false } })
			})
		})
	}

	// 导入文件
	const onUpload = () => {
		const input = document.createElement('input')
		input.type = 'file'
		input.accept = '.xlsx,.xls'
		input.onchange = (e: any) => {
			const [file] = e.target?.files ?? []
			if (file) {
				const type = getFileType(file.name)
				const types = ['xls', 'xlsx']
				if (types.includes(type ?? '')) {
					setState({ file })
				} else {
					message.error('上传失败，文件的格式与模板不一致')
				}
			}
		}
		input.style.display = 'none'
		input.click()
		document.body.appendChild(input)
	}

	// 确认导入
	const onConfirmUpload = () => {
		if (state.file) {
			const fromData = new FormData()
			fromData.append('file', state.file)
            fromData.append('addedCommodityCodeList', ids.join())
			setState({ confirmUpload: { loading: true } })
			setUploadFile<Partial<Results>>(fromData)
				.then(({ data }) => {
                    // 本地检查重复
                        onImportResultsHandler(data)
                        setState({ file: null })
				})
				.finally(() => {
					setState({ confirmUpload: { loading: false } })
				})
		}
	}

	// 文本输入暂存
	const onInputText = (e: ChangeEvent<HTMLTextAreaElement>) => {
		let { value } = e.target
		const maxRows = 1000 - ids.length
        console.log(maxRows)
		const maxSize = 100
		const list = value?.trim().replace(/ +/g, ' ').split('\n').filter(Boolean)
		// 超过最大行截断
		if ((list?.length ?? 0) > maxRows) {
			value = value?.split('\n').splice(0, maxRows).join('\n')
		}
		// 超过单行最大输入字符数截断
		if (list.some(item => item.length > maxSize)) {
			value = list.map(item => item.substring(0, maxSize)).join('\n')
		}
		setState({ textImport: _.assign(state.textImport, { value }) })
	}

	// 导入文本
	const onImportText = () => {
        const params = {
            addedCommodityCodeList: ids,
			commodityCodeList: state.textImport?.value.trim().replace(/ +/g, ' ').split('\n').filter(Boolean),
		}
		const n =
			(params.commodityCodeList?.length ?? 0) 
		if ((params.commodityCodeList?.length ?? 0) === 0) {
			message.error('导入失败，请输入有效商品信息')
		} else if (n <= (1000 - ids.length)) {
			setState({ textImport: _.assign(state.textImport, { loading: true }) })
			setImportText(params)
				.then(({ data }) => {
					// 本地检查重复
                    onImportResultsHandler(data)
                    setState({ textImport: { value :'', loading: false } })
				})
				.catch(() => {
					setState({ textImport: _.assign(state.textImport, { loading: false }) })
				})
		} else {
			message.error('导入失败，商品超出1000条记录')
		}
	}

	// 导入结果处理
    const onImportResultsHandler = (value?: Partial<Results>) => {
        console.log(value)
        onImportResults(value)
	}

    const init = () => {
		if ((countdown?.timeEnd ?? 0) > Date.now()) {
			setState({ templateDownload: { loading: false, disabled: true } })
			onCountdownTask(countdown, setCountdown).then(() => {
				setCountdown(void 0)
				setState({ templateDownload: { loading: false, disabled: false } })
			})
		} else {
			setCountdown(void 0)
			setState({ templateDownload: { loading: false, disabled: false } })
		}
	}
	useEffect(init, [])

	return (
		<div className={style.commodity_import}>
			<div className={cx(style.commodity_import_item, style.commodity_import_upload)}>
				<div className={style.commodity_import_title}>
					<Typography.Text strong>批量商品导入</Typography.Text>
					<div className={style.commodity_import_upload_btn_page}>
						<Button
							type="primary"
							ghost
							loading={state.confirmUpload?.loading}
							disabled={state.file === null}
							onClick={onConfirmUpload}
						>
							确认导入
						</Button>
						<Button
							type="primary"
							loading={state.templateDownload?.loading}
							disabled={state.templateDownload?.disabled}
							ghost
							icon={<DownloadOutlined />}
							onClick={onDownload}
						>
							下载模版
							<Template open={state.templateDownload?.disabled}>
								({Math.floor(((countdown?.timeEnd ?? 0) - (countdown?.timeStart ?? 0)) / 1000)})
							</Template>
						</Button>
					</div>
				</div>
				<div className={style.commodity_import_item_content}>
					<Template
						open={state.file !== null}
						fillers={
							<Button type="primary" disabled={ids.length>=1000} icon={<UploadOutlined />} onClick={onUpload}>
								上传文件
							</Button>
						}
					>
						<div className={style.file_content}>
							<div className={style.file_content_text}>
								<span>{state.file?.name.replace(/^(.{12}).*$/, '$1...')}</span>
								<span className={style.file_content_text_type}>.{getFileType(state.file?.name)}</span>
							</div>
							<Popover content={`移除文件: ${state.file?.name}`}>
								<CloseOutlined onClick={() => setState({ file: null })} />
							</Popover>
						</div>
					</Template>
				</div>
				<div className={style.commodity_import_item_description}>
					支持扩展名：.xlxs .xls，最多支持导入1000个商品
				</div>
			</div>
			<div className={cx(style.commodity_import_item, style.commodity_import_text)}>
				<div className={style.commodity_import_title}>
					<Typography.Text strong>批量商品添加</Typography.Text>
					<div className={style.commodity_import_upload_btn_page}>
						<Button type="primary" disabled={state.textImport?.value.length === 0} onClick={onImportText}>
							确认添加
						</Button>
					</div>
				</div>
				<div className={style.commodity_import_item_content}>
					<Input.TextArea
						value={state.textImport?.value}
						placeholder="输入商品编码"
						autoSize={{ minRows: 7, maxRows: 7 }}
						variant={'borderless'}
						onChange={onInputText}
					/>
				</div>
				<div className={style.commodity_import_item_description}>
					输入商品编码，一个商品一行，最多支持1000个商品
				</div>
			</div>
		</div>
	)
}

export default Index
