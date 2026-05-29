import React, { ChangeEvent, useContext, useEffect } from '@shared/deps/react'
import { Button, Input, Modal, Popover, Space, Table, Typography, message } from '@shared/deps/antd'
import { cx } from '@shared/deps'
import { useLocalStorageState, useSetState } from '@shared/deps/ahooks'
import { AppointPriceParams, AppointPriceResult, Countdown, Results, State, RepeatRowKeys } from './interface'
import { CloseOutlined, DownloadOutlined, UploadOutlined } from '@ant-design/icons'
import {
	getCommodityListEndRowKey,
	setCommondityRowKey,
	checkRepeat,
	getFileType,
	getUploadTemplateHandler,
	onCountdownTask,
	setPriceHandler,
	getAppointAndRebatePrice
} from './utils'
import { getAppointPrice, setImportText, setUploadFile } from '@/api/home/quick'
import { failCommodityColumns } from './config'
import { QuickContext } from '../..'
import { ADD_INDEX } from '@/utils'
import { storageKey } from '@/const'
import Template from '@/components/template'
import style from './style.module.scss'
import _ from '@shared/deps/lodash'

const Index: React.FC = () => {
	const quickContext = useContext(QuickContext)
	const { STANDARD_LIST, NON_STANDARD_LIST, SECOND_LIST, setQuickContext } = quickContext
	const [state, setState] = useSetState<Partial<State>>({
		file: null,
		templateDownload: { loading: false, disabled: false },
		textImport: {
			value: '',
			loading: false
		},
		operationResults: {
			open: false,
			failCommodityList: []
		}
	})
	const [countdown, setCountdown] = useLocalStorageState<Countdown | undefined>(
		storageKey('shopping-download-commodity-tamplate-countdown')
	)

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
				setCountdown(undefined)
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
			const standardCommodityListSize = STANDARD_LIST?.length ?? 0
			const nonStandardCommodityListSize = NON_STANDARD_LIST?.length ?? 0
			const secondCommodityListSize = SECOND_LIST?.length ?? 0
			fromData.append('file', state.file)
			fromData.append('nonStandardCommodityListSize', nonStandardCommodityListSize.toString())
			fromData.append('standardCommodityListSize', standardCommodityListSize.toString())
			fromData.append('secondClassCommodityListSize', secondCommodityListSize.toString())
			setState({ confirmUpload: { loading: true } })
			setUploadFile<Partial<Results>>(fromData)
				.then(({ data }) => {
					// 本地检查重复
					checkRepeat(quickContext, data).then(result => {
						setState({ file: null, operationResults: _.assign(data ?? {}, { open: true }) })
						if (data.successNum) {
							onImportResultsHandler(data, result)
						}
					})
				})
				.finally(() => {
					setState({ confirmUpload: { loading: false } })
				})
		}
	}

	// 文本输入暂存
	const onInputText = (e: ChangeEvent<HTMLTextAreaElement>) => {
		let { value } = e.target
		const maxRows = 300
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
			commodityStrList: state.textImport?.value.trim().replace(/ +/g, ' ').split('\n').filter(Boolean),
			nonStandardCommodityListSize: NON_STANDARD_LIST?.length ?? 0,
			standardCommodityListSize: STANDARD_LIST?.length ?? 0,
			secondClassCommodityListSize: SECOND_LIST?.length ?? 0
		}
		const n =
			(params.commodityStrList?.length ?? 0) +
			(NON_STANDARD_LIST?.length ?? 0) +
			(STANDARD_LIST?.length ?? 0) +
			(SECOND_LIST?.length ?? 0)
		if ((params.commodityStrList?.length ?? 0) === 0) {
			message.error('导入失败，请输入有效商品信息')
		} else if (n <= 300) {
			setState({ textImport: _.assign(state.textImport, { loading: true }) })
			setImportText<Partial<Results>>(params)
				.then(({ data }) => {
					// 本地检查重复
					checkRepeat(quickContext, data).then(result => {
						setState({
							textImport: { value: '', loading: false },
							operationResults: _.assign(data ?? {}, { open: true })
						})
						if (data.successNum) {
							onImportResultsHandler(data, result)
						}
					})
				})
				.catch(() => {
					setState({ textImport: _.assign(state.textImport, { loading: false }) })
				})
		} else {
			message.error('导入失败，商品超出300条记录')
		}
	}

	// 导入结果处理
	const onImportResultsHandler = (value?: Partial<Results>, repeatRowKeys?: RepeatRowKeys) => {
		const {
			nonStandardList: nonStandardListCopy,
			standardList: standardListCopy,
			secondClassList: secondClassListCopy
		} = value ?? {}
		// 查询指定价
		const commodityKeyList = _.concat(
			nonStandardListCopy ?? [],
			standardListCopy ?? [],
			secondClassListCopy ?? []
		).reduce<Partial<AppointPriceParams>[]>((list, item) => {
			const { commodityId, specificationList } = item
			if (specificationList?.length) {
				specificationList.forEach(({ productionCodeId }) => {
					list.push({ commodityId, productionCodeId })
				})
			} else {
				list.push({ commodityId })
			}
			return list
		}, [])
		setState({ operationResults: _.assign(value ?? {}, { open: true }) })
		getAppointAndRebatePrice(commodityKeyList).then(data => {
			// 增加自增ID作为唯一标识
			const STANDARD_LIST_END_ROW_KEY = getCommodityListEndRowKey(STANDARD_LIST)
			const NON_STANDARD_LIST_END_ROW_KEY = getCommodityListEndRowKey(NON_STANDARD_LIST)
			const SECOND_LIST_END_ROW_KEY = getCommodityListEndRowKey(SECOND_LIST)
			const _STANDARD_LIST = _.concat(
				setCommondityRowKey(standardListCopy, STANDARD_LIST_END_ROW_KEY) ?? [],
				STANDARD_LIST?.filter(item => !repeatRowKeys?.standardRepeatRowKeys?.includes(item.commodityRowKey)) ??
					[]
			)
			const _NON_STANDARD_LIST = _.concat(
				setCommondityRowKey(nonStandardListCopy, NON_STANDARD_LIST_END_ROW_KEY) ?? [],
				NON_STANDARD_LIST?.filter(
					item => !repeatRowKeys?.nonStandardRepeatRowKeys?.includes(item.commodityRowKey)
				) ?? []
			)
			const _SECOND_LIST = _.concat(
				setCommondityRowKey(secondClassListCopy, SECOND_LIST_END_ROW_KEY) ?? [],
				SECOND_LIST?.filter(item => !repeatRowKeys?.secondRepeatRowKeys?.includes(item.commodityRowKey)) ?? []
			)
			setQuickContext?.({
				STANDARD_LIST: setPriceHandler(_STANDARD_LIST, data),
				NON_STANDARD_LIST: setPriceHandler(_NON_STANDARD_LIST, data),
				SECOND_LIST: setPriceHandler(_SECOND_LIST, data)
			})
		})
		getAppointPrice<Partial<AppointPriceResult>[] | null>(commodityKeyList).then(({ data }) => {})
	}

	// 关闭导入结果
	const onCloseBatchOperationResults = () => {
		setState({ operationResults: _.assign(state.operationResults, { open: false }) })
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
							<Button type="primary" icon={<UploadOutlined />} onClick={onUpload}>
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
					支持扩展名：.xlxs .xls，最多支持导入300个商品
				</div>
			</div>
			<div className={cx(style.commodity_import_item, style.commodity_import_text)}>
				<div className={style.commodity_import_title}>
					<Typography.Text strong>批量商品添加</Typography.Text>
					<div className={style.commodity_import_upload_btn_page}>
						<Button
							type="primary"
							loading={state.textImport?.loading}
							disabled={state.textImport?.value.length === 0}
							onClick={onImportText}
						>
							确认导入
						</Button>
					</div>
				</div>
				<div className={style.commodity_import_item_content}>
					<Input.TextArea
						value={state.textImport?.value}
						placeholder="输入商品型号/商品编码和数量"
						autoSize={{ minRows: 7, maxRows: 7 }}
						// bordered={false}
						onChange={onInputText}
					/>
				</div>
				<div className={style.commodity_import_item_description}>
					输入商品型号/商品编码和数量，用空格隔开，一个商品一行，最多支持300个商品
				</div>
			</div>
			<Modal
				title="批量操作结果"
				open={state.operationResults?.open}
				cancelButtonProps={{ hidden: true }}
				onCancel={onCloseBatchOperationResults}
				onOk={onCloseBatchOperationResults}
			>
				<Space direction="vertical">
					<Typography.Text type="secondary">
						成功{' '}
						<Typography.Text type="success" strong>
							{state.operationResults?.successNum ?? 0}
						</Typography.Text>{' '}
						条
					</Typography.Text>
					<Typography.Text type="secondary">
						失败{' '}
						<Typography.Text type="danger" strong>
							{state.operationResults?.failNum ?? 0}
						</Typography.Text>{' '}
						条
					</Typography.Text>
				</Space>
				<Template open={(state.operationResults?.failNum ?? 0) > 0}>
					<Table
						rowKey={'index'}
						columns={failCommodityColumns}
						dataSource={ADD_INDEX(state.operationResults?.failCommodityList)}
						pagination={false}
						style={{ marginTop: 8 }}
					/>
				</Template>
			</Modal>
		</div>
	)
}

export default Index
