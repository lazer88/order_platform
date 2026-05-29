import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Form, Input, message } from '@shared/deps/antd'
import TableRender, { TableContext, TableRefProps, TabsProps } from '@/components/table-render'
import { useContext, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useNavigate } from 'react-router-dom'
import { PlusOutlined } from '@/assets/images/icons'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { getBtnJurisdiction, inputLimitedReg } from '@/utils/common'
import { IConsultTableItem } from '@/interface/price-consult'
import ResultModal, { IProps } from '@/components/result-modal'
import Progress from '@/views/approval/components/progress'
import { columnsList, chooseSchema } from './config'
import OperationFactory, { CodedApi, TabType, UncodedApi } from './operationFactory'
import UploadModal from '@/components/import-modal'
import AnswerSelect from './common/create/components/answer-select'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'

interface IState {
	applicationTime?: number[]
	applicationTimeEnd?: string
	applicationTimeStart?: string
	codeItemLike?: string
	createdNameLike?: string
	opptyProjectCodeLike?: string
	opptyProjectNameLike?: string
	page?: number
	rootOrgIdList?: number[]
	rootOrgNameLike?: string
	size?: number
	statusList?: number[]
}

interface StateModal extends ConfirmProps {
	actionName: string
	id: number
}

export default () => {
	const navigate = useNavigate()
    const tableRef = useRef<TableRefProps>(null)
    const { user } = useSelector((store: StoreState) => store.counter)
    const [stateModal, setStateModal] = useSetState<StateModal>({ visible: false, actionName: '', title: '', id: 0 })
    const [state, setState] = useState<
		Partial<{
			open: boolean
			showProgressName: boolean
			processInstanceId: string
		}>
        >()
    const [showImportModal, setShowImportModal] = useState<any>({visible: false})
    
	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'> | null>(null)
    const navigateToView = (tab: string, record: IConsultTableItem, type: string) => {
		navigate(toPath(`/consult/consult-price/${tab}/view`), { state: { id: record.id, type: type, status: record.status, tabName: tab } })
	}
	const navigateToEdit = (tab: string, record: IConsultTableItem) => {
		navigate(toPath(`/consult/consult-price/${tab}/edit`), { state: { id: record.id, type: 'inquiry', status: record.status, tabName: tab  } })
	}
	const navigateToApprove = (tab: string,record: IConsultTableItem) => {
		navigate(toPath(`/consult/consult-price/${tab}/approval`), {
			state: { businessKey: record.id, processInstanceId: record?.processInstanceId, tabName: tab,status: record.status }
		})
	}
    const handleImportItems = (data: any, activeTab: TabType) => {
        setShowImportModal({ visible: false })
        navigate(`${location.pathname}/${activeTab}/create`, {
            state: {
                ...data,
                tabName: activeTab,
                importItem: activeTab == 'coded' ?data.materialList: data.items, opptyProjectId: data.projectId || data.opptyProjectId, opptyProjectName: data.projectName, opptyProjectCode: data.projectCode,
            }
        })
    }
    const actions = (activeTab: TabType) => {
		return activeTab == 'device'?[{
            type: 'primary',
            src: `${location.pathname}/${activeTab}/create`,
            icon: <PlusOutlined />,
            children: "新增",
            onClick: () => {
                navigate(`${location.pathname}/${activeTab}/create`, {state: {tabName: activeTab}})
            }
        }]:[
			{
				type: 'primary',
				src: `${location.pathname}/${activeTab}/create`,
				icon: <PlusOutlined />,
                children: "新增",
				onClick: () => {
					navigate(`${location.pathname}/${activeTab}/create`,{state: {tabName: activeTab}})
				}
            },
            {
				type: 'primary',
				src: `${location.pathname}/${activeTab}/import`,
				children: '导入',
                onClick: () => {
                    console.log(activeTab, importConfig(activeTab))
                    setShowImportModal({ visible: true, ...importConfig(activeTab)})
				}
			}
		]
    }
    const importConfig = (activeTab: TabType) => {
        const typeApis = OperationFactory.getApis(activeTab)
        const conf: {[key: string]: object} = {
            'coded': {
                title: '有编码询价单',
                template: {
                    api: (typeApis as CodedApi | UncodedApi).getTemplateFileTemplate,
                    name: `价格咨询-有编码物料询价-导入模板`
                },
                maxSize: 300,
                uploadConfig: {
                    accept: '.xlsx',
                    postName: 'file',
                    max: 1,
                    importFile: (typeApis as CodedApi | UncodedApi).uploadMaterialImportFile
                },
                handleFile: (typeApis as CodedApi | UncodedApi).getMaterialImportSuccessData,
                getSuccessData: (data:any) => handleImportItems(data, activeTab),
                downloadFailedFile: (typeApis as CodedApi | UncodedApi).getMaterialFailData
            },
            'uncoded': {
                title: '无编码询价单',
                template: {
                    api: (typeApis as CodedApi | UncodedApi).getTemplateFileTemplate,
                    name: `价格咨询-无编码物料询价-导入模板`
                },
                maxSize: 50,
                uploadConfig: {
                    accept: '.xlsx',
                    postName: 'file',
                    max: 1,
                    importFile: (typeApis as CodedApi | UncodedApi).uploadMaterialImportFile
                },
                handleFile: (typeApis as CodedApi | UncodedApi).getMaterialImportSuccessData,
                getSuccessData:  (data:any) => handleImportItems(data, activeTab),
                downloadFailedFile: (typeApis as CodedApi | UncodedApi).getMaterialFailData
            }
        }
        return conf[activeTab]
    }

    const onRequest = (key: string, values: Partial<IState>) => {
        const executor = OperationFactory.getExecutor(key as TabType);
		return new Promise<{ records: Partial<IConsultTableItem>[]; total: number }>((resolve, reject) => {
			const { applicationTime, ...rest } = values
			const [timeStart, timeEnd] = applicationTime ?? []
			const params = {
				...rest,
				applicationTimeStart: timeStart ? +new Date(timeStart + ' 00:00:00') : null,
				applicationTimeEnd: timeEnd ? +new Date(timeEnd + ' 23:59:59') : null
			}
			executor('getTable',params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	}

	const actionConf = (
        id: number,
        status: number,
        tabType: TabType
	): {
		[key: string]: {
			title: string
			description: string
            content: string
            formConfig?: any
            loading?: boolean
            footer?: any
            type?: "form" | "text" | "table" 
            errList?: JSX.Element
			warningMsg: string
			onConfirm?: Function
		}
	} => ({
		del: {
			title: '删除确认',
			description: '删除价格咨询',
			content: '删除后，数据不可恢复',
            warningMsg: '请确认，是否继续？',
            type: 'text',
            footer: [{
						key: 'back',
						onClick: () => setStateModal({ visible: false }),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleDel(id, status, tabType),
						btnText: '删除'
					}],
		},
		submit: {
			title: '提交确认',
			description: '提交价格咨询单',
			content: '提交后不可修改',
            warningMsg: '请确认，是否继续？',
            type: 'text',
			onConfirm: () => handleSubmit(id, status, tabType)
        },
        submitApply: {
			title: '提交并申请核价确认',
            description: '提交价格咨询单并申请核价',
            loading: false,
			content: '提交后不可修改，',
            warningMsg: '请确认，是否继续？',
            type: 'form',
			onConfirm: (e:any) => handleApplySubmit(id, status,e)
        },
	})
    const createActionRenderer = (tabType: TabType) => {
        return {
            view: {
                title: '查看',
                permission: 'view',
                func: (id: number, record: IConsultTableItem) =>
                    navigateToView(tabType, record, record.status === 21 ? 'consult' : 'inquiry')
            },
            edit: {
                title: '编辑',
                permission: 'edit',
                func: (id: number, record: IConsultTableItem) => navigateToEdit(tabType, record)
            },
            approve: {
                title: '审批单',
                permission: 'approval',
                func: (id: number, record: IConsultTableItem) => navigateToApprove(tabType, record)
            },
            del: {
                title: '删除',
                permission: 'delete',
                func: (id: number, record: IConsultTableItem) =>
                    setStateModal({
                        ...actionConf(id, record.status, tabType)['del'],
                        visible: true,
                        id: id,
                        actionName: 'del',
                    })
            },
            submit: {
                title: '提交',
                permission: 'submit',
                func: (id: number,record: IConsultTableItem) =>
                    setStateModal({
                        visible: true,
                        ...actionConf(id, record.status, tabType)['submit'],
                        id: id,
                        actionName: 'submit',
                        footer: undefined
                    })
            },
            submitApply: {
                title: '提交并申请核价',
                permission: 'apply-submit',
                func: (id: number,record: IConsultTableItem) =>
                    setStateModal({
                        visible: true,
                        ...actionConf(id, record.status, tabType)['submitApply'],
                        id: id,
                        actionName: 'submit',
                        formConfig: {
                            initialValues: {
                                ...record,
                                pricingApplicationUser: user.id
                            },
                            content: <>
                                <Form.Item
                                        label="核价申请人"
                                        name={'pricingApplicationUser'}
                                    >
                                        {user.nickname}
                                    </Form.Item>
                                    <Form.Item
                                        label="物料信息答疑联系人"
                                        name="materialInfoAnsweringUserId"
                                        required
                                        rules={[{required: true}]}
                                    >
                                        <AnswerSelect />
                                    </Form.Item>
                                    <Form.Item
                                        label="指派科室领导审批"
                                        rules={[{required: true}]}
                                        name="assignDeptLeader"
                                        required
                                    >
                                        <AnswerSelect />
                                    </Form.Item>
                                    <Form.Item
                                        required
                                        name="assignProcPricingUserEmail"
                                        label="指定采购核价员邮箱号"
                                    rules={[{ required: true }, {
                                        validator: async (_: any, value: string) => {
                                            if (value && inputLimitedReg(5).test(value)) {
                                                throw new Error('请输入中英文、数字')
                                            }
                                        }
                                    }]}
                                    >
                                        <Input placeholder='请输入' maxLength={20}/>
                                    </Form.Item></>
                        },
                        footer: undefined
                    })
            },
            progress: {
                title: '审批进度',
                permission: 'progress',
                func: (id: number, record: IConsultTableItem) =>
                    setState({ open: true, showProgressName: true, processInstanceId: record.processInstanceId })
            }
        }
        
         
      };
    
	const handleSubmit = useMemoizedFn(async (id: number, status: number, activeTab: TabType) => {
		try {
            const res = await OperationFactory.getApis(activeTab).submitPriceConsult({ id, status })
			if (res.data.resultFlag) {
				message.success('提交价格咨询单成功')
				setStateModal({ visible: false })
				tableRef?.current?.tableInit?.()
			} else {
				handleError(res)
			}
		} catch (error) {
			handleError(error)
		}
	})
    const handleApplySubmit =  useMemoizedFn(async (id: number, status: number, e) => {
        try {
            setStateModal({...stateModal, loading: true })
            const res = await OperationFactory.getApis('uncoded').listApplyAndSubmit({ priceWbmId: id, status,...e })
			if (res.data.resultFlag) {
				message.success('提交价格咨询单成功')
				setStateModal({ visible: false , loading: false})
				tableRef?.current?.tableInit?.()
            } else {
				handleError(res,[{
                title: '序号',
                render: (v: string, record: any, index: number) => index + 1
            },
            {
                title: '询价单号',
                dataIndex: 'code',
                render: (v: string) => v || '--'
            },
            {
                title: '物料名称',
                dataIndex: 'materialName',
                render: (v: string) => v || '--'
            },
            {
                title: '失败原因',
                dataIndex: 'failReason',
                render: (v: string) => v || '--'
            }])
			}
		} catch (error) {
			handleError(error, [{
                title: '序号',
                render: (v: string, record: any, index: number) => index + 1
            },
            {
                title: '询价单号',
                dataIndex: 'code',
                render: (v: string) => v || '--'
            },
            {
                title: '物料名称',
                dataIndex: 'materialName',
                render: (v: string) => v || '--'
            },
            {
                title: '失败原因',
                dataIndex: 'failReason',
                render: (v: string) => v || '--'
            }])
		}
	})
    
	const handleDel = useMemoizedFn(async (id: number, status: number, activeTab: TabType) => {
		try {
            const res = await OperationFactory.getApis(activeTab).delPriceConsult({ id, status })
			if (res.data) {
				message.success('删除价格咨询单成功')
                setStateModal({ visible: false })
				tableRef?.current?.tableInit?.()
			} else {
				handleError(res)
			}
		} catch (error) {
			handleError(error)
		}
	})
	const handleError = useMemoizedFn((err, columns?: object[]) => {
		const item = err.response?.data || err
        if (item.popupType === 2) {
            setStateModal({visible:false})
			setStateModal({
				visible: true,
                title: '操作失败',
                type: 'text',
				description: stateModal.description,
				content: <div style={{ marginBottom: 8, fontSize: 12, color: '#333' }}>{item.msg}</div>,
				warningMsg: '操作失败，请检查!',
				footer: [
					{
						key: 'submit',
						type: 'primary',
						onClick: () => setStateModal({ visible: false }),
						btnText: '确定'
					}
				]
			})
		} else {
			setStateModal({ visible: false })
			setResultData({
                tableColumns: columns || [
                    {
                        title: '序号',
                        render: (v: string, record: any, index: number) => index + 1
                    },
					{
						title: '商品类目',
						dataIndex: 'category'
					},
					{
						title: '商品型号',
						dataIndex: 'model'
					},
					{
						title: '商品编码',
						dataIndex: 'code'
					},
					{
						title: '生产用编码',
						dataIndex: 'commodityProductionCode',
						render: (_: string) => _ || '--'
					},
					{
						title: '失败原因',
						dataIndex: 'failReason'
					}
				],
				title: '操作失败',
				single: true,
				description: '以下商品无法咨询价格，',
				warnMsg: '操作失败，请检查',
				failList: !columns? item.data.failCommodityList: item.data?.failMaterialList 
			})
		}
	})
	const tabs: Partial<TabsProps> = useMemo(() => {
        return {
			items: [
				{
					label: '设备/加减询价',
					key: 'device'
				},
				{
					label: '有编码物料询价',
					key: 'coded'
                },
                {
					label: '无编码物料询价',
					key: 'uncoded'
				}
			].filter(i => getBtnJurisdiction(`/consult/consult-price/${i.key}`)).map(item => {
				return {
                    ...item,
                    ref:tableRef,
					query: {
						properties:chooseSchema
                    },
                    scroll: { x: 3000 },
                    actions: actions(item.key as TabType),
					columns: columnsList(createActionRenderer(item.key as TabType), navigateToView, item.key),
					onRequest: values => onRequest(item.key, values)
				}
			})
		}
	}, [])
	return (
		<>
            <TableRender
                type='tab'
                tabs={tabs}
            />

			{stateModal.visible && <ConfirmModal {...stateModal} onCancel={() => setStateModal({ visible: false })} />}
			{!!resultData && <ResultModal visible={!!resultData} {...resultData} onOk={() => setResultData(null)} />}
			<Progress
				open={state?.open}
				showProgressName={state?.showProgressName}
				processInstanceId={state?.processInstanceId}
				onClose={() => setState?.({ open: false })}
            />
            {showImportModal.visible && (
                <UploadModal
                    hasTip={true}
                    onClose={() => setShowImportModal({ visible: false })}
                    {...showImportModal}
                    
                />
            )}
		</>
	)
}
