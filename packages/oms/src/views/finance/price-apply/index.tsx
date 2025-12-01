import { ModalTypeEnum } from './components/const'
import { deepCopy, downloadFileFromStream, getBtnJurisdiction, getDictInfo } from '@/utils'
import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useLocalStorageState, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import dayjs from '@shared/deps/dayjs'
import { Button, message, Space, Checkbox, Dropdown, MenuProps, Form, Typography } from '@shared/deps/antd'
import { useLocation, useNavigate } from 'react-router-dom'
import {
	cancelEstimate,
	disableEstimate,
	enableEstimate,
	getCancel,
	getDelete,
	getDisable,
	getEnable,
	getExport,
	getExportEXT,
	getSubmit
} from '@/api/finance/price-apply'
import OperateModal from './components/operate-modal'
import { DataType, drawerStateType, modalDataType } from './components/interface'
import ExtensionDrawer from './components/extension-drawer'
import AdvanceShipmentDrawer from './components/advance-shipment-drawer'
import UploadApproval from './components/upload-approval'
import Progress from '@/views/approval/components/progress'
import ChangeCommodityStatus from './components/change-commodity-status'
import TableRender, { TabsProps, TableRefProps } from '@/components/table-render'
import { applyTabs, bntList, columns, getParamsTime, operatePermiss, pricePage, properties, timeObject } from './config'
import { Columns } from './interface'
import { importConfigType, importType } from './components/upload-approval/upload-modal/interface'
import Style from './style.module.scss'
import UploadModal from './components/upload-approval/upload-modal'
import Template from '@/components/template'

export default () => {
	const navigate = useNavigate()
	const tableRef = useRef<TableRefProps>(null)
	const { state: HistoryState } = useLocation()
	const [customePageSize, setCustomePageSize] = useLocalStorageState<number | undefined>('CustomePageSize')

	const [exportLoading, setExportLoading] = useState(false)

	const [modalData, setModalData] = useSetState<modalDataType>({
		visible: false,
		operateType: '',
		loading: false,
		id: 0,
		failData: {
			title: '编辑保存失败',
			msg: '此价格申请单已不存在',
			warningMsg: '保存失败，请检查！',
			table: undefined
		}
	})


	const [uploadModalState, setUploadModalState] = useSetState<{ visible: boolean, type: importType }>({
		visible: false,
		type: '', // 导入类型
	})


	const [extensionDrawerState, setExtensionDrawerState] = useSetState<drawerStateType>({
		id: 0,
		type: '',
		open: false,
		loading: false,
		submitLoading: false
	})
	const [advanceShipmentDrawerState, setAdvanceShipmentDrawerState] = useSetState<drawerStateType>({
		id: 0,
		type: '',
		open: false,
		loading: false,
		submitLoading: false
	})

	// 审批进度
	const [progressState, setProgressState] = useSetState({
		open: false,
		processInstanceId: ''
	})

	// 修改商品状态
	const [changeCommodityStatusState, setChangeCommodityStatusState] = useSetState<{ visible: boolean, type: 'disable' | 'enable' }>({
		type: 'disable',
		visible: false,
	})

	const onClose = useMemoizedFn(() => {
		setModalData({ visible: false, loading: false })
	})

	const getDel = useMemoizedFn(() => {
		getDelete(modalData.id)
			.then(res => {
				onClose()
				message.success('删除申请单成功')
				tableRef?.current?.tableInit?.()
			})
			.catch(({ code, msg }) => {
				if (msg) {
					setModalData({
						loading: false,
						visible: true,
						operateType: ModalTypeEnum.NEW_OPERATE_FAIL_TABLE,
						failData: {
							type: '操作',
							title: '删除失败',
							msg: code === 'G2669' ? '此价格申请单已删除' : msg,
							warningMsg: code === 'G2669' ? '不可重复删除，请检查!' : '删除失败，请检查!'
						}
					})
				}
			})
	})

	const getDisables = useMemoizedFn((type?: string) => {
		setModalData({ loading: true })
		if (type === 'prices') {
			getDisable(modalData.id)
				.then(res => {
					onClose()
					message.success('禁用价格申请单成功')
					tableRef?.current?.tableInit?.()
				})
				.catch(({ code, msg }) => {
					if (msg) {
						setModalData({
							visible: true,
							loading: false,
							operateType: ModalTypeEnum.NEW_OPERATE_FAIL_TABLE,
							failData: {
								type: '操作',
								title: '禁用失败',
								msg: msg,
								warningMsg: '禁用失败，请检查!'
							}
						})
					}
				})
		}
		if (type === 'advanceshipment') {
			disableEstimate(modalData.id)
				.then(res => {
					onClose()
					message.success('禁用预估价格申请单成功')
					tableRef?.current?.tableInit?.()
				})
				.catch(({ code, msg }) => {
					if (msg) {
						setModalData({
							visible: true,
							loading: false,
							operateType: ModalTypeEnum.NEW_OPERATE_FAIL_TABLE,
							failData: {
								type: '操作',
								title: '禁用预估价',
								msg: msg,
								warningMsg: '操作失败!'
							}
						})
					}
				})
		}
	})

	const getEnables = useMemoizedFn((type?: string) => {
		setModalData({ loading: true })
		if (['prices1', 'prices2'].includes(type ?? '')) {
			getEnable(modalData.id)
				.then(res => {
					onClose()
					message.success('启用价格申请单成功')
					tableRef?.current?.tableInit?.()
				})
				.catch(({ code, msg }) => {
					if (msg) {
						setModalData({
							visible: true,
							loading: false,
							operateType: ModalTypeEnum.NEW_OPERATE_FAIL_TABLE,
							failData: {
								type: '操作',
								title: '启用失败',
								msg: msg,
								warningMsg: '启用失败，请检查!'
							}
						})
					}
				})
		}
		if (['advanceshipment1', 'advanceshipment2'].includes(type ?? '')) {
			enableEstimate(modalData.id)
				.then(res => {
					onClose()
					message.success('启用预估价格申请单成功')
					tableRef?.current?.tableInit?.()
				})
				.catch(({ code, msg }) => {
					if (msg) {
						setModalData({
							visible: true,
							loading: false,
							operateType: ModalTypeEnum.NEW_OPERATE_FAIL_TABLE,
							failData: {
								type: '操作',
								title: '启用预估价',
								msg: msg,
								warningMsg: '操作失败，请检查!'
							}
						})
					}
				})
		}
	})

	const getCancels = useMemoizedFn((type?: string) => {
		setModalData({ loading: true })
		if (type === 'prices') {
			getCancel(modalData.id)
				.then(res => {
					onClose()
					message.success('作废价格申请单成功')
					tableRef?.current?.tableInit?.()
				})
				.catch(({ code, msg }) => {
					if (msg) {
						setModalData({
							visible: true,
							loading: false,
							operateType: ModalTypeEnum.NEW_OPERATE_FAIL_TABLE,
							failData: {
								type: '操作',
								title: '作废失败',
								msg: msg,
								warningMsg: '作废失败，请检查!'
							}
						})
					}
				})
		}
		if (type === 'advanceshipment') {
			cancelEstimate(modalData.id)
				.then(res => {
					onClose()
					message.success('作废预估价格申请单成功')
					tableRef?.current?.tableInit?.()
				})
				.catch(({ code, msg }) => {
					if (msg) {
						setModalData({
							visible: true,
							loading: false,
							operateType: ModalTypeEnum.NEW_OPERATE_FAIL_TABLE,
							failData: {
								type: '操作',
								title: '作废预估价',
								msg: msg,
								warningMsg: '操作失败，请检查!'
							}
						})
					}
				})
		}
	})

	const getSub = useMemoizedFn(() => {
		setModalData({ loading: true })
		getSubmit(modalData.id)
			.then(res => {
				onClose()
				message.success('提交价格申请单成功')
				tableRef?.current?.tableInit?.()
			})
			.catch(({ code, msg, data }) => {
				if (msg) {
					setModalData({
						visible: true,
						loading: false,
						operateType: ModalTypeEnum.NEW_OPERATE_FAIL_TABLE,
						failData: {
							type: '操作',
							title: '提交失败',
							msg: msg,
							warningMsg: code === 'G2665' ? '提交失败!' : '提交失败，请检查!',
							table: code === 'G2664' ? data : undefined
						}
					})
				}
			})
	})

	const typeConf = {
		view: {
			title: '查看',
			fun: (record: Columns, tabKey?: string) => {
				if (tabKey === 'prices') {
					navigate(`/admin/finance/price-apply/${tabKey}/look`, { state: { id: record.id, type: 'look' } })
				} else {
					tabKey === 'extension'
						? setExtensionDrawerState({
							type: 'look',
							open: true,
							id: record.id,
							processInstanceId: '',
							sceneType: record.sceneType
						})
						: setAdvanceShipmentDrawerState({
							type: 'look',
							open: true,
							id: record.id,
							processInstanceId: ''
						})
				}
			}
		},
		approve: {
			title: '审批单',
			fun: (record: Columns, tabKey?: string) => {
				if (tabKey === 'prices') {
					navigate(`/admin/finance/price-apply/${tabKey}/approve`, {
						state: {
							id: record.id,
							processInstanceId: record.processInstanceId,
							path: '/finance/price-apply',
							type: 'approve'
						}
					})
				} else {
					tabKey === 'extension'
						? setExtensionDrawerState({
							type: 'approve',
							open: true,
							id: record.id,
							processInstanceId: record.processInstanceId,
							sceneType: record.sceneType
						})
						: // setAdvanceShipmentDrawerState({ type: 'approve', open: true, id: record.priceApplicationId ?? 0, processInstanceId: record.processInstanceId })
						navigate(`/admin/finance/price-apply/${tabKey}/approve`, {
							state: {
								id: record.id,
								priceID: record.priceApplicationId ?? 0,
								processInstanceId: record.processInstanceId,
								path: '/finance/price-apply',
								type: 'ASapprove'
							}
						})
				}
			}
		},
		approveProgress: {
			title: '审批进度',
			fun: (record: Columns) => {
				record.processInstanceId &&
					setProgressState({
						open: true,
						processInstanceId: record.processInstanceId
					})
			}
		},
		disable: {
			title: '禁用',
			fun: (record: Columns, tabKey?: string) => {
				setModalData({
					id: record.id,
					visible: true,
					operateType: ModalTypeEnum.DISABLE,
					failData: { type: tabKey, title: '', msg: '' }
				})
			}
		},
		canel: {
			title: '作废',
			fun: (record: Columns, tabKey?: string) =>
				setModalData({
					id: record.id,
					visible: true,
					operateType: ModalTypeEnum.CANCEL,
					failData: { type: tabKey, title: '', msg: '' }
				})
		},
		enable: {
			title: '启用',
			fun: (record: Columns, tabKey?: string) => {
				const getTabKey = dayjs().valueOf() < dayjs(record.endTime).valueOf() ? `${tabKey}1` : `${tabKey}2`
				setModalData({
					id: record.id,
					visible: true,
					failData: { type: getTabKey, title: '', msg: '' },
					operateType: ModalTypeEnum.ENABLE
				})
			}
		},
		estimatedPrice: {
			title: '授予预估价',
			fun: (record: Columns) => {
				navigate('/admin/finance/price-apply/prices/estimated-price', {
					state: {
						id: record.id,
						processInstanceId: record.processInstanceId,
						path: '/finance/price-apply',
						type: 'estimatedPrice'
					}
				})
			}
		},
		editEstimatedPrice: {
			title: '编辑预估价',
			fun: (record: Columns) =>
				navigate('/admin/finance/price-apply/prices/edit-estimated-price', {
					state: { id: record.id, type: 'editEstimatedPrice' }
				})
		},
		lookEstimatedPrice: {
			title: '查看预估价',
			fun: (record: Columns, tabKey: string) => {
				if (tabKey === 'prices') {
					navigate('/admin/finance/price-apply/prices/look-estimated-price', {
						state: { id: record.naturePriceApplicationId, type: 'lookEstimatedPrice' }
					})
				}
				if (tabKey === 'advanceshipment') {
					navigate('/admin/finance/price-apply/prices/look-estimated-price', {
						state: { id: record.estimatePriceApplicationId, type: 'lookEstimatedPrice' }
					})
				}
			}
		},
		officialPrice: {
			title: '查看正式价',
			fun: (record: Columns) =>
				navigate('/admin/finance/price-apply/prices/official-price', {
					state: { id: record.naturePriceApplicationId, type: 'officialPrice' }
				})
		},
		priceCode: {
			title: '价格单号',
			fun: (record: Columns) => {
				navigate(`/admin/finance/price-apply/prices/look`, {
					state: { id: record.priceApplicationId, type: 'look' }
				})
			}
		}
	}

	const [selectedRowKey, setSelectedRowKey] = useSetState<Record<string, React.Key[]>>({})

	const rowSelection = (key: string) => {
		return {
			selectedRowKeys: selectedRowKey[key] ?? [],
			preserveSelectedRowKeys: true,
			onChange: (selectedRowKeys: React.Key[], selectedRows: DataType[]) => {
				setSelectedRowKey({ [key]: selectedRowKeys })
			}
		}
	}

	const dropdownMenu = useMemo(() => {
		const dropdownMenuList: MenuProps['items'] = [
			{ key: '1', label: '待我审批' },
			{ key: '2', label: '已选择' },
			{ key: '3', label: '全部' }
		]
		const list = dropdownMenuList.map(i => {
			return { ...i, disabled: exportLoading }
		})
		return list
	}, [exportLoading])

	// 操作按钮组件
	const Operate: React.FC<Columns & { tabKey: string; selectFun?: string }> = config => {
		const { tabKey, statusActionList, actionList, selectFun, priceCode, code } = config
		const btnList = statusActionList ? statusActionList : actionList ?? []
		btnList?.sort((a, b) => {
			return bntList.indexOf(a) - bntList.indexOf(b)
		})

		if (selectFun == 'priceCode') {
			return (
				<a
					onClick={() => {
						typeConf?.['priceCode']?.fun(config)
					}}
				>
					{priceCode ? priceCode : '--'}
				</a>
			)
		}
		if (selectFun == 'code') {
			return (
				<a
					style={{ marginLeft: config.nature === 2 ? '40px' : '0px', color: '#503FA6' }}
					onClick={() => {
						typeConf?.['priceCode']?.fun(config)
					}}
				>
					{code}
				</a>
			)
		}
		return (
			<Space>
				{btnList?.map((i: string, index: number) => {
					return getBtnJurisdiction(`/finance/price-apply/prices/${operatePermiss[i]}`) ? (
						<a
							key={index}
							style={{ color: ['禁用', '作废'].includes(i) ? '#F03C3C' : '#503FA6' }}
							onClick={() =>
								Object.values(typeConf)
									.find(e => e.title === i)
									?.fun(config, tabKey)
							}
						>
							{i}
						</a>
					) : null
				})}
			</Space>
		)
	}

	const ExportFn = (tabKey: string, btnKey: string, ExpParam?: object) => {
		const params =
			btnKey === '3' && HistoryState?.tab?.[tabKey]?.params
				? getParamsTimeObject(tabKey, HistoryState?.tab?.[tabKey]?.params)
				: {}
		getExport({ exportType: btnKey, ...params, ...ExpParam })
			.then((res: any) => {
				const { data, headers } = res
				const name = decodeURIComponent(headers?.['content-disposition'] ?? '').replaceAll(
					'attachment; filename=',
					''
				)
				downloadFileFromStream(data, name)
				setTimeout(() => {
					setExportLoading(false)
				}, 1500)
			})
			.catch(() => setExportLoading(false))
	}

	const ExportEXTFn = (tabKey: string, btnKey: string, ExpParam?: object) => {
		const params =
			btnKey === '3' && HistoryState?.tab?.[tabKey]?.params
				? getParamsTimeObject(tabKey, HistoryState?.tab?.[tabKey]?.params)
				: {}
		getExportEXT({
			exportType: btnKey,
			...params,
			...ExpParam
		})
			.then((res: any) => {
				const { data, headers } = res
				const name = decodeURIComponent(headers?.['content-disposition'] ?? '').replaceAll(
					'attachment; filename=',
					''
				)
				downloadFileFromStream(data, name)
				setTimeout(() => {
					setExportLoading(false)
				}, 1500)
			})
			.catch(() => setExportLoading(false))
	}

	const actionsOperate = (key: string) => {
		return (
			<Space size={16}>
				{(key === 'prices' && getBtnJurisdiction(`/finance/price-apply/prices/finance-export`)) ||
					(key === 'extension' && getBtnJurisdiction(`/finance/price-apply/extension/export`)) ? (
					<Dropdown
						overlayClassName={'popcascc'}
						menu={{
							items: dropdownMenu as MenuProps['items'],
							onClick: v => {
								setExportLoading(true)
								if (key === 'prices') {
									if (v.key === '1') {
										ExportFn(key, v.key)
									} else if (v.key === '2') {
										const priceApplicationIds = selectedRowKey[key]
										if (priceApplicationIds?.length > 0) {
											ExportFn(key, v.key, { priceApplicationIds: priceApplicationIds })
										} else {
											setExportLoading(false)
											message.error('请选择需导出数据')
										}
									} else if (v.key === '3') {
										ExportFn(key, v.key)
									}
								} else if (key === 'extension') {
									if (v.key === '1') {
										ExportEXTFn(key, v.key)
									} else if (v.key === '2') {
										const getSelectedRowKey = selectedRowKey[key]
										if (getSelectedRowKey?.length > 0) {
											ExportEXTFn(key, v.key, { extensionApplicationIds: getSelectedRowKey })
										} else {
											setExportLoading(false)
											message.error('请选择需导出数据')
										}
									} else if (v.key === '3') {
										ExportEXTFn(key, v.key)
									}
								}
							}
						}}
						trigger={['hover']}
						placement="bottom"
						arrow
					>
						<Button type="primary" loading={exportLoading}>
							{key === 'prices' ? '财务导出' : '导出'}
						</Button>
					</Dropdown>
				) : (
					<></>
				)}
				{
					getBtnJurisdiction(`/finance/price-apply/${key}/import-approval`) &&
					<Button
						type="primary"
						onClick={() => {
							setUploadModalState({
								visible: true,
								type: key as importType,
							})
						}}
					>
						导入审批
					</Button>
				}
				{
					getBtnJurisdiction(`/finance/price-apply/${key}/change-status`) && key === 'prices' &&
					<Button
						type="primary"
						onClick={() => {
							setUploadModalState({
								visible: true,
								type: 'enableOrder',
							})
						}}
					>
						批量启用整单
					</Button>
				}
				{
					getBtnJurisdiction(`/finance/price-apply/${key}/batch-extension`) && key === 'prices' &&
					<Button
						type="primary"
						onClick={() => {
							setUploadModalState({
								visible: true,
								type: 'extensionSetting',
							})
						}}
					>
						批量延期设置
					</Button>
				}
				{key === 'prices' && getBtnJurisdiction(`/finance/price-apply/prices/change-status`) && (
					<Dropdown
						overlayClassName={'popcascc'}
						menu={{
							items: [
								{ key: '1', label: '系统操作' },
								{ key: '2', label: '批量导入' },
							],
							onClick: v => {
								if (v.key === '1') {
									setChangeCommodityStatusState({ visible: true, type: 'enable' })
								} else {
									setUploadModalState({
										visible: true,
										type: 'enableCommodity',
									})
								}
							}
						}}
						trigger={['hover']}
						placement="bottom"
						arrow
					>
						<Button
							type="primary"
							loading={exportLoading}
						>
							批量启用商品
						</Button>
					</Dropdown>
				)}
				{key === 'prices' && getBtnJurisdiction(`/finance/price-apply/prices/change-status`) && (
					<Dropdown
						overlayClassName={'popcascc'}
						menu={{
							items: [
								{ key: '1', label: '系统操作' },
								{ key: '2', label: '批量导入' },
							],
							onClick: v => {
								if (v.key === '1') {
									setChangeCommodityStatusState({ visible: true, type: 'disable' })
								} else {
									setUploadModalState({
										visible: true,
										type: 'disableCommodity',
									})
								}
							}
						}}
						trigger={['hover']}
						placement="bottom"
						arrow
					>
						<Button
							type="primary"
							loading={exportLoading}
							ghost
							danger
						>
							批量禁用商品
						</Button>
					</Dropdown>
				)}
				{
					getBtnJurisdiction(`/finance/price-apply/${key}/change-status`) && key === 'prices' &&
					<Button
						type="primary"
						onClick={() => {
							setUploadModalState({
								visible: true,
								type: 'disableOrder',
							})
						}}
						ghost
						danger
					>
						批量禁用整单
					</Button>
				}
			</Space>
		)
	}

	const dependenciesOperate: React.FC<string> = key => {
		return (
			<Space size={16}>
				<Template open={!!selectedRowKey?.[key]?.length}>
					已选择 <Typography.Link>{selectedRowKey?.[key]?.length} </Typography.Link>项
				</Template>
				<Form.Item name={'isMyApproval'} valuePropName="checked" initialValue={true}>
					<Checkbox>仅看待我审批</Checkbox>
				</Form.Item>
			</Space>
		)
	}

	const getParamsTimeObject = useMemoizedFn((key, values) => {
		const val = deepCopy(values)
		timeObject.map(i => {
			if (val[i]) {
				if (key === 'extension' && ['applicationTime', 'endTimeBeforeExtension'].includes(i)) {
					val[`${i}Start`] = getParamsTime(val[i][0])
					val[`${i}End`] = getParamsTime(val[i][1], true)
				} else {
					val[`${i}From`] = getParamsTime(val[i][0])
					val[`${i}To`] = getParamsTime(val[i][1], true)
				}
				delete val[i]
			}
		})
		return val
	})

	const onRequest = useMemoizedFn((key, values) => {
		const params = getParamsTimeObject(key, values)
		return new Promise<Partial<{}>>((resolve, reject) => {
			pricePage[key]?.(params)
				// pricePage[key]?.({ ...values, size: customePageSize })
				.then(({ data }) => {
					setCustomePageSize(data?.size)
					// if (data?.size !== customePageSize) {
					// 	setHistory({
					// 		...history,
					// 		tab: {
					// 			...history?.tab,
					// 			advanceshipment: {
					// 				...history?.tab?.advanceshipment,
					// 				pagination: {
					// 					page: history?.tab?.advanceshipment?.pagination?.page ?? 1,
					// 					size: data?.size
					// 				}
					// 			},
					// 			extension: {
					// 				...history?.tab?.extension,
					// 				pagination: {
					// 					page: history?.tab?.extension?.pagination?.page ?? 1,
					// 					size: data?.size
					// 				}
					// 			},
					// 			prices: {
					// 				...history?.tab?.prices,
					// 				pagination: {
					// 					page: history?.tab?.prices?.pagination?.page ?? 1,
					// 					size: data?.size
					// 				}
					// 			},
					// 		}
					// 	})
					// }
					resolve(data)
				})
				.catch(reject)
		})
	})

	const tabs: Partial<TabsProps> = useMemo(() => {
		const getBtnJurisdictionTabs = applyTabs.filter((i, index) =>
			getBtnJurisdiction(`/finance/price-apply/${i.key}`)
		)
		return {
			items: getBtnJurisdictionTabs.map(item => {
				return {
					...item,
					ref: tableRef,
					query: {
						properties: properties(item.key)
					},
					columns: columns({ tabs: item.key, Operate }),
					onRequest: values => onRequest(item.key, values),
					rowSelection:
						getBtnJurisdiction(`/finance/price-apply/prices/finance-export`) &&
							['prices', 'extension'].includes(item.key)
							? rowSelection(item.key)
							: undefined,
					actions: actionsOperate(item.key),
					dependencies: dependenciesOperate(item.key),
					scroll: { x: 2500 },
					onQueryChange: () => {
						setSelectedRowKey({ [item.key]: [] })
					}
				}
			})
		}
	}, [selectedRowKey, exportLoading, HistoryState])

	return (
		<>
			<div className={Style['pirce-apply-index']}>
				<TableRender tabs={tabs} />
			</div>
			<OperateModal
				{...modalData}
				delSelect={getDel}
				submit={getSub}
				getDisable={getDisables}
				getEnable={getEnables}
				getCancel={getCancels}
				onClose={onClose}
			/>
			<ExtensionDrawer
				drawerState={extensionDrawerState}
				setDrawerState={setExtensionDrawerState}
				onClose={() => {
					setExtensionDrawerState({ type: '', open: false, loading: false, submitLoading: false })
					tableRef?.current?.tableInit?.()
				}}
			></ExtensionDrawer>
			<AdvanceShipmentDrawer
				drawerState={advanceShipmentDrawerState}
				setDrawerState={setAdvanceShipmentDrawerState}
				onClose={() => {
					setAdvanceShipmentDrawerState({ type: '', open: false, loading: false, submitLoading: false })
				}}
				onSubmit={() => {
					tableRef?.current?.tableInit?.()
					setAdvanceShipmentDrawerState({ type: '', open: false, loading: false, submitLoading: false })
				}}
			></AdvanceShipmentDrawer>
			<Progress
				open={progressState.open}
				processInstanceId={progressState.processInstanceId}
				onClose={() => setProgressState({ open: false })}
			/>
			<ChangeCommodityStatus
				visible={changeCommodityStatusState.visible}
				type={changeCommodityStatusState.type}
				onClose={() => {
					setChangeCommodityStatusState({ visible: false })
				}}
			></ChangeCommodityStatus>
			{uploadModalState.visible && <UploadModal
				visible={uploadModalState.visible}
				type={uploadModalState.type}
				onClose={() => {
					setUploadModalState({ visible: false })
				}}
			/>}
		</>
	)
}
