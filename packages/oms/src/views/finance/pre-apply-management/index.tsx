import { getHvacList } from "@/api/consult/hvac"
import TableRender, { TableRefProps, TabsProps } from "@/components/table-render"
import { useBoolean } from "@/hooks"
import { Alert, Button, Checkbox, Dropdown, Form, Space, Typography } from "@shared/deps/antd"
import { useCallback, useMemo, useRef, useState } from "@shared/deps/react"
import { preApplyTableColumn, formInputList, dalayApplyTableColumn } from '@shared/src/views/pre-apply/config'
import { ITableItem } from '@shared/src/views/pre-apply/interface'
import { useNavigate } from "react-router-dom"
import { message } from "antd/lib"
import { downloadFileFromStream, getBtnJurisdiction } from "@/utils/common"
import { useDebounceFn, useSetState } from "@shared/deps/ahooks"
import Template from "@/components/template"
import { EXPORT_TYPE, EXPORT_TYPE_MAP, getChooseCommodity, getExportName, schemaConfig } from "./config"
import { enableListById, disableListById, getTableInfo, invalidListById } from "@/api/finance/forecast/pre-apply"
import OperationFactory from "./operationFactory"
import DelayApplyDetail from "./components/delay-apply-detail"
import DelayApplyApproval from "./components/delay-apply-approval"
import  CompConfirmModal,{ ConfirmProps } from "@shared/src/components/confirm-modal"
import dayjs from "@shared/deps/dayjs"
import PreImport, { ImportType } from "./components/pre-import"
import Progress from "@/views/approval/components/progress"
import ChooseCommodity from "./components/choose-commodity"

export type TabType = 'pre-apply' | 'delay-apply' | 'change-apply';

export default () => {
    const navigate: any = useNavigate()
    const tableRef = useRef<TableRefProps>(null)
    const tabsRef = useRef<TableRefProps>(null)
    const [open, modal] = useBoolean(false)
    const [state, setState] = useState<{ id: number; type: string; processInstanceId?: string;  status?: number}>({ id: 0, type: '',processInstanceId : ''})
    const [exportLoading, setExportLoading] = useSetState<Record<string, boolean>>({
        'pre-apply': false,
        'change-apply': false,
        'delay-apply': false,
    })
    const [progressState, setProgressState] = useSetState({
		open: false,
		showProgressName: false,
		processInstanceId: ''
	})
    const [selectedRowKeys, setSelectedRowKeys] = useSetState<Record<string, React.Key[]>>({})
    const [showDrawer, setShowDrawer] = useState({id: 0, open: false, type: ''})
    const [importState, setImportState] = useState<{ open: boolean; type: TabType }>({ open: false, type: 'pre-apply' })
    const [showModal, onShowModal] = useBoolean(false) //启用弹窗
    const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({ //启用校验弹窗
		title: '',
		description: '',
		onCancel: () => {}
	})

	const [showTable, onShowTable] = useSetState<{ showModal: boolean; type: 'enableCommodityPage' | 'disableCommodityPage' | '' }>( //批量启用禁用商品-系统操作
		{
			showModal: false,
			type: ''
		}
	)

	const [importModal, setImportModal] = useSetState<{ showImportModal: boolean; type: '' | ImportType }>( //批量导入
		{
			showImportModal: false,
			type: ''
		}
	)

    const navigateToView = (tabType: TabType, record: ITableItem) => {
        navigate(`${location.pathname}/${tabType}/view`, { state: { id: record.id, status: record.status, type: 'view' } })
    }
    const navigateToApprove = (tabType: TabType , record: ITableItem) => {
            navigate(`${location.pathname}/${tabType}/approval`, {
                state: { businessKey: record.id, processInstanceId: record?.processInstanceId ,tabName: tabType, status: record.status}
            })
        }
    const createActionRenderer = useCallback((tabType: TabType) => {
        return {
            view: {
                title: '查看',
                permission: 'view',
                func: (id: number, record: ITableItem, type = tabType) => {
                    if (type === 'pre-apply') {
                        navigate(`${location.pathname}/${type}/view`, { state: { id: record.id, type: 'view', } })
                    } else if (type == 'delay-apply') {
                        setState({ id: record.id, type: 'view', })
                        modal.on()
                    } else {
                        navigateToView(type, record)
                    }
                }
            },
            approval: {
                title: '审批单',
                permission: 'approval',
                func: (id: number, record: ITableItem) => {
                    if (tabType === 'pre-apply') {
                        navigate(`${location.pathname}/${tabType}/approval`, { state: { id: record.id, type: 'approval',processInstanceId: record.processInstanceId } })
                        // navigate(`${location.pathname}/${tabType}/approval`, { state: { id: record.id, type: 'approval', processInstanceId: '04491781-604a-11ef-be65-66806a631407' } })
                    } else if (tabType == 'delay-apply') {
                        setState({ id: record.id, type: 'approval',processInstanceId: record.processInstanceId })
                    modal.on()
                    } else {
                        navigateToApprove(tabType, record)
                    }
                }
            },
            progress: {
                title: '审批进度',
                permission: 'progress',
                func: (id: number, record: ITableItem) => {
                    if (record?.processInstanceId) {
                        setProgressState({ open: true, showProgressName: false, processInstanceId: record?.processInstanceId })
                    } else {
                        message.error('当前单据没有审批流')
                    }
                }
            },

            enable:{
                title: '启用',
                permission: 'able',
                func: (id: number, record: ITableItem) => showConfirmModal(id, record,'enable')
            },
             disable:{
                title: '禁用',
                permission: 'able',
                func: (id: number, record: ITableItem) => showConfirmModal(id, record,'disable')
            },
             cancel:{
                title: '作废',
                permission: 'cancel',
                func: (id: number, record: ITableItem) => showConfirmModal(id, record, 'cancel')
            },

        }
    }, [navigateToView]);

    const showConfirmModal = (id: React.Key, record: ITableItem, type: string) => {
		const modalOption: { [key: string]: Omit<ConfirmProps, 'visible'> } = {
			enable: {
				title: '启用确认',
				onCancel: () => onShowModal.off(),
				description: '启用报价单',
				content: (
					<>
						{dayjs().valueOf() < +record?.endTime
							? '此预报单仍有效，启用后将继续生效，'
							: '此预报单已失效，启用后将直接失效，'}
					</>
				),
				warningMsg: <>请确认，是否继续？</>,
				footer: [
					{
						key: 'back',
						onClick: () => onShowModal.off(),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						type: 'primary',
						showLoading: true,
						onClick: () => handleItem(id, 'enable'),
						btnText: '启用'
					}
				]
			},
			disable: {
				title: '禁用确认',
				onCancel: () => onShowModal.off(),
				description: '禁用预报单',
				content: <>禁用后，此预报单将不生效，</>,
				warningMsg: '请确认，是否继续？',
				footer: [
					{
						key: 'back',
						ghost: true,
						type: 'primary',
						onClick: () => onShowModal.off(),
						btnText: '取消'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleItem(id, 'disable'),
						btnText: '禁用'
					}
				]
			},
			cancel: {
				title: '作废确认',
				onCancel: () => onShowModal.off(),
				description: '作废预报单',
				content: <>作废后，此预报单将永久失效，</>,
				warningMsg: '请确认，是否继续？',
				errList: (
					<>
						<Alert message="注意：作废后，将同步设置【允许延期=否】" type="error" />
					</>
				),
				footer: [
					{
						key: 'back',
						ghost: true,
						type: 'primary',
						onClick: () => onShowModal.off(),
						btnText: '取消'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleItem(id, 'cancel'),
						btnText: '作废'
					}
				]
			}
		}
		setModalData(modalOption[type])
		onShowModal.on()
	}

	const handleItem = (id: React.Key, type: string) => {
		return new Promise<void>((resolve, reject) => {
			const typeConf: { [key: string]: { title: string; successTxt: string; func: Function } } = {
				enable: {
					title: '启用',
					successTxt: '启用预报单',
					func: enableListById
				},
				disable: {
					title: '禁用',
					successTxt: '禁用预报单',
					func: disableListById
				},
				cancel: {
				    title: '作废',
				    successTxt: '作废预报单',
				    func: invalidListById
				}
			}

			typeConf[type]
				.func(id)
				.then((res: any) => {
					onShowModal.off()
					if (res.code == '00000') {
						message.success(`${typeConf[type].successTxt}成功`)
						onShowModal.off()
						tableRef.current?.tableInit()
						resolve()
					}
				})
				.catch((err: any) => {
					const e = err?.response?.data || err
					if (e?.popupType === 2) {
						setModalData({
							title: `操作失败`,
							onCancel: () => onShowModal.off(),
							description: typeConf[type].successTxt,
							content: <>{e?.msg}</>,
							warningMsg: `操作失败，请检查！`,
							footer: [
								{
									key: 'submit',
									type: 'primary',
									onClick: () => onShowModal.off(),
									btnText: '确定'
								}
							]
						})
						onShowModal.on()
					}
					reject(err)
				})
		})
	}


    const items = (key: string) => [
        {
            label: EXPORT_TYPE_MAP[EXPORT_TYPE.APPROVAL],
            key: 'item-3',
            onClick: () =>
                !exportLoading[key] && onExport(key, EXPORT_TYPE.APPROVAL)
        },
        {
            label: EXPORT_TYPE_MAP[EXPORT_TYPE.PART],
            key: 'item-1',
            onClick: () =>
                selectedRowKeys[key]?.length >= 1 ? !exportLoading[key] && onExport(key, EXPORT_TYPE.PART): message.error('请选择需导出数据')
        }, // 菜单项务必填写 key
        {
            label: EXPORT_TYPE_MAP[EXPORT_TYPE.ALL],
            key: 'item-2', onClick: () => {
                !exportLoading[key] && onExport(key, EXPORT_TYPE.ALL)
            }
        }
    ]
    const manageDependencies: React.FC<string> = key => {
		return (
			<Space size={16}>
				<Template open={!!selectedRowKeys?.[key]?.length}>
					已选择 <Typography.Link style={{fontWeight: 600}}>{selectedRowKeys?.[key]?.length} </Typography.Link>项
				</Template>
				<Form.Item name={'isMyApproval'} valuePropName="checked" initialValue={true}>
					<Checkbox>仅看待我审批</Checkbox>
				</Form.Item>
			</Space>
		)
	}
    const actions = (activeTab: TabType) => {
        const conf = {
			'pre-apply': [
				{
					type: 'html',
					src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}/finance-export`,
					children: (
						<Dropdown menu={{ items: items(activeTab) }} placement="bottom"
                            arrow={{ pointAtCenter: true }}>
							<Button type="primary" loading={exportLoading[activeTab] ?? false}>
								财务导出
							</Button>
						</Dropdown>
					)
				},
				{
					type: 'html',
					src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}/able`,
					children: (
                        <Dropdown
                            placement="bottom"
                            arrow={{ pointAtCenter: true }}
							menu={{
								items: [
									{
										label: '系统操作',
										key: 'enable-1',
										onClick: () => onShowTable({ showModal: true, type: 'enableCommodityPage' })
									},
									{
										label: '批量导入',
										key: 'enable-2',
										onClick: () =>
											setImportModal({ showImportModal: true, type: 'enableCommodity' })
									}
								]
							}}
						>
							<Button type="primary">
								批量启用商品
							</Button>
						</Dropdown>
					)
				},
				{
					type: 'primary',
					src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}/able`,
					text: '批量启用整单',
					onClick: () => setImportModal({ showImportModal: true, type: 'enableList' })
				},
				{
					type: 'primary',
					src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}/batch-delay`,
					text: '批量延期设置',
					onClick: () => setImportModal({ showImportModal: true, type: 'batchDelay' })
				},
				{
					type: 'html',
					src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}/able`,
					children: (
                        <Dropdown
                            placement="bottom"
                            arrow={{ pointAtCenter: true }}
							menu={{
								items: [
									{
										label: '系统操作',
										key: 'disable-1',
										onClick: () => onShowTable({ showModal: true, type: 'disableCommodityPage' })
									},
									{
										label: '批量导入',
										key: 'disable-2',
										onClick: () =>
											setImportModal({ showImportModal: true, type: 'disableCommodity' })
									}
								]
							}}
						>
							<Button type="primary">
								批量禁用商品
							</Button>
						</Dropdown>
					)
				},
				{
					type: 'default',
					danger: true,
					src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}/able`,
					text: '批量禁用整单',
					onClick: () => setImportModal({ showImportModal: true, type: 'disableList' })
				}
			],
			'delay-apply': [
				{
					type: 'html',
					src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}/export`,
					children: (
						<Dropdown menu={{ items: items(activeTab) }} placement="bottom"
                            arrow={{ pointAtCenter: true }}>
							<Button type="primary" loading={exportLoading[activeTab] ?? false}>
								导出
							</Button>
						</Dropdown>
					)
				},
				{
					type: 'primary',
					src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}/import`,
					children: '导入审批',
					onClick: () => setImportModal({ showImportModal: true, type: 'delayApproval' })
				}
			],
			'change-apply': [
				{
					type: 'html',
					src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}/finance-export`,
					children: (
						<Dropdown menu={{ items: items(activeTab) }} placement="bottom"
                            arrow={{ pointAtCenter: true }}>
							<Button type="primary" loading={exportLoading[activeTab] ?? false}>
								财务导出
							</Button>
						</Dropdown>
					)
				}
			]
		}
        return conf[activeTab]
    }

	const approvalClose = (update?: boolean) => {
		update ? tableRef.current?.tableInit() : ''
		onShowTable({ showModal: false, type: '' })
		modal.off()
	}
    const onRequest = (key: any, values: any) => {
        return new Promise<{ records: Partial<ITableItem>[]; total: number }>((resolve, reject) => {
            const { startTime, applyTime, endTime, delayApplyTime, delayTime, ...rest } = values
            const [timeStart, timeEnd] = startTime ?? []
            const params =
				key == 'delay-apply'
					? {
							...rest,
							applicationTimeStart: delayApplyTime ? +new Date(delayApplyTime[0] + ' 00:00:00') : null,
							applicationTimeEnd: delayApplyTime ? +new Date(delayApplyTime[1] + ' 23:59:59') : null,
							endTimeBeforeExtensionStart: delayTime ? +new Date(delayTime[0] + ' 00:00:00') : null,
							endTimeBeforeExtensionEnd: delayTime ? +new Date(delayTime[1] + ' 23:59:59') : null,
					  }
					: {
							...rest,
							applicationTimeFrom: applyTime ? +new Date(applyTime[0] + ' 00:00:00') : null,
							applicationTimeTo: applyTime ? +new Date(applyTime[1] + ' 23:59:59') : null,
							endTimeFrom: endTime ? +new Date(endTime[0] + ' 00:00:00') : null,
							endTimeTo: endTime ? +new Date(endTime[1] + ' 23:59:59') : null,
							startTimeFrom: timeStart ? +new Date(timeStart + ' 00:00:00') : null,
							startTimeTo: timeEnd ? +new Date(timeEnd + '  23:59:59') : null
					  }
           
            OperationFactory.getApis(key).getTableInfo(params)
                .then(({ data }) => {
                    resolve(data)
                })
                .catch(reject)
        })
    }
    const { run: onExport } = useDebounceFn(
		(key, type) => {
			try {
				console.log(key, type, 'onExport')
				setExportLoading({ [key]: true })
				const { page, size, startTime, applyTime, endTime, delayApplyTime, delayTime, ...rest } =
					tableRef.current?.getParams() || {}
				const [timeStart, timeEnd] = startTime ?? []
				const params =
					key == 'delay-apply'
						? {
								...rest,
								applicationTimeStart: delayApplyTime ? delayApplyTime[0] : null,
								applicationTimeEnd: delayApplyTime ? delayApplyTime[1] : null,
								endTimeBeforeExtensionStart: delayTime ? delayTime[0] : null,
								endTimeBeforeExtensionEnd: delayTime ? delayTime[1] : null
						  }
						: {
								...rest,
								applicationTimeFrom: applyTime ? +new Date(applyTime[0] + ' 00:00:00') : null,
								applicationTimeTo: applyTime ? +new Date(applyTime[1] + ' 23:59:59') : null,
								endTimeFrom: endTime ? +new Date(endTime[0] + ' 00:00:00') : null,
								endTimeTo: endTime ? +new Date(endTime[1] + ' 23:59:59') : null,
								startTimeFrom: timeStart ? +new Date(timeStart + ' 00:00:00') : null,
								startTimeTo: timeEnd ? +new Date(timeEnd + '  23:59:59') : null
						  }

				const FIELD_MAP: Record<TabType, string> = {
					'pre-apply': 'forecastQuotationIdList',
					'delay-apply': 'extensionApplicationIds',
					'change-apply': 'changeApplyIdList' 
				}

				const param = {
					exportType: type,
					...(type == 2 && FIELD_MAP[key as TabType]
						? { [FIELD_MAP[key as TabType]]: selectedRowKeys[key] }
						: params)
				}
				OperationFactory.getApis(key)
					.exportPreApply(param)
					.then(res => {
						downloadFileFromStream(
							res.data,
							`预报单-${getExportName(key, type)}-${dayjs().format('YYYY-MM-DD-HHmm')}.xlsx`
						)
						setTimeout(() => {
							setExportLoading({ [key]: false })
						}, 1500)
					})
					.finally(() => {
						setSelectedRowKeys({ [key]: [] })
						setExportLoading({ [key]: false })
					})
			} catch (err) {
				console.log(err)
				// message.error(`导出发生错误、请联系管理员`)
			}
		},
		{
			trailing: true,
			wait: 800
		}
	)
    const tabs: Partial<TabsProps> = useMemo(() => {
        return {
            items: [
                {
                    label: '预报申请',
                    key: 'pre-apply'
                },
                {
                    label: '延期申请',
                    key: 'delay-apply'
                },
                {
                    label: '变更申请',
                    key: 'change-apply'
                }
            ].filter(i => getBtnJurisdiction(`/finance/pre-apply-management/${i.key}`)).map(item => {
                return {
                    ...item,
                    ref: tableRef,
                    query: {
                        properties: schemaConfig?.[item.key]
                    },
                    scroll: { x: 3200 },
                    dependencies: manageDependencies(item.key),
                    actions: actions(item.key as TabType),
                    columns: item.key != 'delay-apply' ? preApplyTableColumn(item.key, createActionRenderer(item.key as TabType)) : dalayApplyTableColumn(createActionRenderer(item.key as TabType),navigateToView),
                    onRequest: values => onRequest(item.key, values),
					rowSelection:
						getBtnJurisdiction(`/finance/pre-apply-management/${item.key}/export`) ||
						getBtnJurisdiction(`/finance/pre-apply-management/${item.key}/finance-export`)
							? {
									type: 'checkbox',
									selectedRowKeys: selectedRowKeys[item.key],
									onChange: (selectedRowKeys1: React.Key[]) => {
										setSelectedRowKeys({ [item.key]: selectedRowKeys1 })
									}
							  }
							: undefined,
                    onQueryChange: () => {
                        setSelectedRowKeys({ ...selectedRowKeys,[item.key]: [] })
                    }
                }
            })
        }
    }, [selectedRowKeys, exportLoading, setSelectedRowKeys, navigateToView])


    return (
        <>
            <TableRender
                type='tab'
                tabs={tabs}
            />
            {open && state.type == 'view' && <DelayApplyDetail open={open} id={state.id} onClose={() => modal.off()} />}
            {open && state.type == 'approval'&& <DelayApplyApproval open={open} id={state.id} processInstanceId={state.processInstanceId} onClose={approvalClose} />}
            {showModal && <CompConfirmModal visible={showModal} centered={true} {...modalData} />}
			{showTable.showModal && (
				<ChooseCommodity
					title={getChooseCommodity(showTable.type)!.title}
					type="checkbox"
					visible={showTable.showModal}
					getData={getChooseCommodity(showTable.type)!.getCommodityList}
					handleList={getChooseCommodity(showTable.type)!.handleList}
					getFailRecord={getChooseCommodity(showTable.type)!.getFailRecord}
					onClose={approvalClose}
				/>
			)}
            {importModal.showImportModal && (
				<PreImport
					{...importModal}
					onClose={() => {
						setImportModal({ showImportModal: false, type: '' })
						tableRef.current?.tableInit()
					}}
				></PreImport>
			)}
            {progressState?.open && (
				<Progress
					{...progressState}
					onClose={() => {
						setProgressState({ open: false })
					}}
				></Progress>
			)}
        </>
    )
}