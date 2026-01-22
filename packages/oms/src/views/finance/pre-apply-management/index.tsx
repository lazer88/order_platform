import { getHvacList } from "@/api/consult/hvac"
import TableRender, { TableRefProps, TabsProps } from "@/components/table-render"
import { useBoolean } from "@/hooks"
import { Alert, Button, Checkbox, Dropdown, Form, Space, Typography } from "@shared/deps/antd"
import { useCallback, useMemo, useRef, useState } from "@shared/deps/react"
import { preApplyTableColumn, formInputList, dalayApplyTableColumn } from '@shared/src/views/pre-apply/config'
import { ITableItem } from '@shared/src/views/pre-apply/interface'
import { useNavigate } from "react-router-dom"
import { message } from "antd/lib"
import { downloadFileFromStream, getBtnJurisdiction } from "@/utils"
import { useDebounceFn, useSetState } from "@shared/deps/ahooks"
import Template from "@/components/template"
import { EXPORT_TYPE, EXPORT_TYPE_MAP, getExportName, schemaConfig } from "./config"
import { getTableInfo } from "@/api/finance/forecast/pre-apply"
import OperationFactory from "./operationFactory"
import DelayApplyDetail from "./components/delay-apply-detail"
import DelayApplyApproval from "./components/delay-apply-approval"
import  CompConfirmModal,{ ConfirmProps } from "@shared/src/components/confirm-modal"
import dayjs from "@shared/deps/dayjs"
import PreImport from "./components/pre-import"
import Progress from "@/views/approval/components/progress"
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
	const [importModal, setImportModal] = useSetState<{ showImportModal: boolean; type: 'decrease' | 'increase' | '' }>( //批量导入
		{
			showImportModal: false,
			type: ''
		}
	)

    const navigateToView = (tabType: TabType, record: ITableItem) => {
        navigate(`${location.pathname}/${tabType}/view`, { state: { id: record.id, status: record.status } })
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
                func: (id: number, record: ITableItem) => {
                    if (tabType == 'delay-apply') {
                        setState({ id: record.id, type: 'view', })
                        modal.on()
                    } else {
                        navigateToView(tabType, record)
                    }
                }
            },
            approval: {
                title: '审批单',
                permission: 'approval',
                func: (id: number, record: ITableItem) => {
                    if (tabType == 'delay-apply') {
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
                permission: 'enable',
                func: (id: number, record: ITableItem) => showConfirmModal(id, record,'enable', )
            },
             disable:{
                title: '禁用',
                permission: 'disable',
                func: (id: number, record: ITableItem) => showConfirmModal(id, record,'disable', )
            },
             cancel:{
                title: '作废',
                permission: 'cancel',
                func: (id: number, record: ITableItem) => showConfirmModal(id,record, 'cancel', )
            },

        }
    }, [navigateToView]);

    const showConfirmModal = (id: React.Key, record: ITableItem, type: string) => {
            const modalOption: { [key: string]: Omit<ConfirmProps, 'visible'> } = {
				enable: {
					title: '启用确认',
					onCancel: () => onShowModal.off(),
					description: '启用报价单',
					content: <>{record.status == 1 ? '此预报单仍有效，启用后将继续生效' : '444444444444'}</>,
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

    const handleItem = (id: React.Key, type: string, ) => {
            // return new Promise<void>((resolve, reject) => {
            // const typeConf: { [key: string]: {title: string; successTxt: string; func: Function; } } = {
            //     enable: {
            //         title: '启用',
            //         successTxt: '启用预报单',
            //         // func: comMonthlyAdd
            //     },
            //     disable: {
            //         title: '禁用',
            //         successTxt: '禁用预报单',
            //         // func: comMonthlyMoveOut
            //     },
            //     cancel: {
            //         title: '作废',
            //         successTxt: '作废预报单',
            //         // func: comMonthlyDeleted
            //     }
            // }

            // typeConf[type]
            //     .func({ id, type: activePane })
            //     .then((res: any) => {
            //         onShowModal.off()
            //         if (res.code == '00000') {
            //             message.success(`商品${typeConf[type].successTxt}成功`)
            //             onShowModal.off()
            //             // tableForm.current?.tableInit()
            //             resolve()
            //         }
            //     })
            //     .catch((err: any) => {

            //         const popupType = err?.response?.data ? err.response.data.popupType : err.popupType
            //         const code = err?.response?.data ? err.response.data.code : err.code
            //         const msg = err?.response?.data ? err.response.data.msg : err.msg
            //         if (popupType == 2) {
            //             const msgObj: { [key: string]: { description: string; warninText?: string } } = {
            //                 G2873: {
            //                     description: '此预报单已不存在，',
            //                     // warninText: `${typeConf[type].title}失败`
            //                 },
            //                 G2874: {
            //                     description: '没有此预报单的权限，',
            //                     // warninText: `${typeConf[type].title}失败`
            //                 },
            //                 G2875: {
            //                     description: '此预报单当前状态为“XX”，',
            //                     // warninText: `不可重复${typeConf[type].title}`
            //                 },
            //                 G2876: {
            //                     description: '此预报单已被扣减使用，不可作废，',
            //                     // warninText: `不可重复${typeConf[type].title}`
            //                 },
                            
            //             }
            //             setModalData({
            //                 // title: `${typeConf[type].title}失败`,
            //                 title: `操作失败`,
            //                 onCancel: () => onShowModal.off(),
            //                 description: msgObj[code].description,
            //                 // warningMsg: `${msgObj[code].warninText}，请检查！`,
            //                 warningMsg: `操作失败，请检查！`,
            //                 footer: [
            //                     {
            //                         key: 'submit',
            //                         type: 'primary',
            //                         onClick: () => onShowModal.off(),
            //                         btnText: '确定'
            //                     }
            //                 ]
            //             })
            //             onShowModal.on()
            //         }
            //         reject(err)
            //     })
            // })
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
					已选择 <Typography.Link>{selectedRowKeys?.[key]?.length} </Typography.Link>项
				</Template>
				<Form.Item name={'isMyApproval'} valuePropName="checked" initialValue={true}>
					<Checkbox>仅看待我审批</Checkbox>
				</Form.Item>
			</Space>
		)
	}
    const actions = (activeTab: TabType) => {
        const conf = {
            'pre-apply': [{
                type: 'html',
                src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}/export`,
                children: (
                    <>
                    <Dropdown menu={{ items: items(activeTab) }}>
                        <Button type="primary" loading={exportLoading[activeTab] ?? false}>
                            财务导出
                        </Button>
                    </Dropdown>
                    </>

                )
            },
            //  {
            //     type: 'primary',
            //     src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}`,
            //     text: '批量延期设置',
            //     onClick: () => { }
            // },
            //  {
            //     type: 'primary',
            //     src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}`,
            //     text: '批量启用整单',
            //     onClick: () => setImportModal({ showImportModal: true, type: 'enable' })
            // },
            //  {
            //     type: 'default',
            //     danger: true,
            //     src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}`,
            //     text: '批量禁用整单',
            //     onClick: () => { }
            // }, 
            // {
            //     type: 'primary',
            //     src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}`,
            //     text: '批量启用商品',
            //     onClick: () => { }
            // }, 
            // {
            //     type: 'default',
            //     danger: true,
            //     src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}`,
            //     text: '批量禁用商品',
            //     onClick: () => { }
            // }
        ],
            'delay-apply': [{
                type: 'html',
                src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}/export`,
                children: (
                    <Dropdown menu={{ items: items(activeTab) }}>
                        <Button type="primary" loading={exportLoading[activeTab] ?? false}>
                            导出
                        </Button>
                    </Dropdown>
                )
            },
            // {
            //     type: 'primary',
            //     src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}`,
            //     children: '导入审批',
            //     onClick: () => {
            //     }
            // }
            ],
            'change-apply': [{
                type: 'html',
                src: `${location.pathname.replaceAll('/admin', '')}/${activeTab}/export`,
                children: (
                    <Dropdown menu={{ items: items(activeTab) }}>
                        <Button type="primary" loading={exportLoading[activeTab] ?? false}>
                            财务导出
                        </Button>
                    </Dropdown>
                )
            }]
        }
        return conf[activeTab]
    }

    const onRequest = (key: any, values: any) => {
        return new Promise<{ records: Partial<ITableItem>[]; total: number }>((resolve, reject) => {
            const { startTime, applyTime,endTime,   ...rest } = values
            const [timeStart, timeEnd] = startTime ?? []
            const params = {
                ...rest,
                applicationTimeFrom: applyTime ? +new Date(applyTime[0] + ' 00:00:00') : null,
                applicationTimeEnd: applyTime ? +new Date(applyTime[1] + ' 00:00:00') : null,
                endTimeFrom: endTime ? +new Date(endTime[0] + ' 00:00:00') : null,
                endTimeEnd: endTime ? +new Date(endTime[1] + ' 00:00:00') : null,
                startTimeFrom: timeStart ? +new Date(timeStart + ' 00:00:00') : null,
                startTimeEnd: timeEnd ? +new Date(timeEnd + '  23:59:59') : null,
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
				const index = key === 'pre-apply' ? 0 : key === 'delay-apply' ? 1 : 2
				// const { getParams } = tabsRef.current?.itemsRef[index]?.current ?? {}
				const { page, size, startTime, applyTime, endTime, ...rest } = tableRef.current?.getParams() || {}
				const [timeStart, timeEnd] = startTime ?? []
				const params = {
					...rest,
					applicationTimeFrom: applyTime ? +new Date(applyTime[0] + ' 00:00:00') : null,
					applicationTimeEnd: applyTime ? +new Date(applyTime[1] + ' 00:00:00') : null,
					endTimeFrom: endTime ? +new Date(endTime[0] + ' 00:00:00') : null,
					endTimeEnd: endTime ? +new Date(endTime[1] + ' 00:00:00') : null,
					startTimeFrom: timeStart ? +new Date(timeStart + ' 00:00:00') : null,
					startTimeEnd: timeEnd ? +new Date(timeEnd + '  23:59:59') : null
				}

				const param = {
					exportType: type,
					...(type == 2 ? { extensionApplicationIds: selectedRowKeys[key] } : params)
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
				message.error(`导出发生错误、请联系管理员`)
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
                    dependencies: manageDependencies,
                    actions: actions(item.key as TabType),
                    columns: item.key != 'delay-apply' ? preApplyTableColumn(item.key, createActionRenderer(item.key as TabType)) : dalayApplyTableColumn(createActionRenderer(item.key as TabType),navigateToView),
                    onRequest: values => onRequest(item.key, values),
                    rowSelection: getBtnJurisdiction(`/finance/pre-apply-management/${item.key}/export`) ?
                        {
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
            {open && state.type == 'approval'&& <DelayApplyApproval open={open} id={state.id} processInstanceId={state.processInstanceId} onClose={() => modal.off()} />}
            {showModal && <CompConfirmModal visible={showModal} {...modalData} />}
            {importModal.showImportModal && (
                <PreImport
                    {...importModal}
                    handleClose={() => tableRef.current?.tableInit()}
                    onClose={() => setImportModal({ showImportModal: false, type: '' })}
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