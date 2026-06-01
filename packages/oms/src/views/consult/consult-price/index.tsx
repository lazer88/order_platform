import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useDebounceFn, useSetState } from '@shared/deps/ahooks'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Button, Checkbox, Dropdown, Form, message, Space, Typography } from '@shared/deps/antd'
import { useMemo, useRef, useState , useContext, useCallback} from '@shared/deps/react'

import dayjs from '@shared/deps/dayjs'
import { downloadFileFromStream, getBtnJurisdiction, getDictInfo } from '@/utils/common'
import { IConsultTableItem } from '@/interface/price-consult'
import { chooseSchema, columnsList, consultPriceTabs, getExportName } from './config'
import TableRender, { TableRefProps, TableContext, TabsProps } from '@/components/table-render'
import Progress from '@/views/approval/components/progress'
import OperationFactory, { TabType } from './operationFactory'
import ImportModal from '@/components/import-modal'
import Template from '@/components/template'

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
    updateTime?: number[]
}
interface Pagination {
    page: number
    size: number
}
interface HistoryState {
    formData: Partial<Object>
    pagination: Pagination
    params: object
    tab: any
    tabKey: string
    id?: number
}

export default () => {
    const navigate: any = useNavigate()
    const tabsRef = useRef<TableRefProps>(null)
    const tableRef = useRef<TableRefProps>(null)
    const { state: HistoryState } = useLocation() as { state: HistoryState | null }
	const [state, setState] = useState<
		Partial<{
			open: boolean
			showProgressName: boolean
			processInstanceId: string
		}>
        >()
    const [importState, setImportState] = useState<{ open: boolean; type: TabType}>({open: false, type: 'device'})
	const [exportLoading, setExportLoading] = useSetState<Record<string, boolean>>({
            'device': false,
            'coded': false,
            'uncoded': false,
        })
	const [selectedRowKeys, setSelectedRowKeys] = useSetState<Record<string, React.Key[]>>({device: [], coded: [], uncoded: []})
	
    const navigateToView =useCallback( (tabType: TabType, record: Partial<IConsultTableItem>, type: string) => {
		navigate(`/consult/consult-price/${tabType}/view`, { state: { id: record.id, type: type, status: record.status ,tabName: tabType} })
	}, [navigate])

	const items = (key: string) => [
		{
			label: '已选择',
			key: 'item-1',
			onClick: () =>
				selectedRowKeys[key].length == 0 ? message.error('请选择需导出数据') : !exportLoading[key] && onExport(key, 1)
		}, // 菜单项务必填写 key
        {
            label: '全部', key: 'item-2', onClick: () => {
                !exportLoading[key] && onExport(key, 2)
            }
        }
	]

	const actions = (key: TabType) => {
		return [
			{
				type: 'html',
				src: `${stripAdminPath(location.pathname)}/${key}/export`,
				children: (
					<Dropdown menu={{items: items(key) }}>
						<Button type="primary" loading={exportLoading[key]?? false}>
							物料导出
						</Button>
					</Dropdown>
				)
            },
            {
				type: 'html',
				src: `${stripAdminPath(location.pathname)}/${key}/import`,
				children: (
					<Button type="primary" loading={exportLoading[key]?? false} onClick={()=> setImportState({open: true, type: key})}>
						导入审批
					</Button>
				)
			}
		]
	}

	const onRequest = (key: string, values: Partial<IState>) => {
		const executor = OperationFactory.getExecutor(key as TabType);
        return new Promise<{ records: Partial<IConsultTableItem>[]; total: number }>((resolve, reject) => {
			const { applicationTime, updateTime, ...rest } = values
			const [timeStart, timeEnd] = applicationTime ?? []
            const params = {
				...rest,
				applicationTimeStart: timeStart ? +new Date(timeStart + ' 00:00:00') : null,
                applicationTimeEnd: timeEnd ? +new Date(timeEnd + '  23:59:59') : null,
                updateTimeStart: updateTime?.[0] ? +new Date(updateTime[0] + ' 00:00:00') : null,
                updateTimeEnd: updateTime?.[1]?+new Date(updateTime[1] + ' 23:59:59') : null,
			}
			executor('getTable',params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	}

	const { run: onExport } = useDebounceFn(
		(key, type) => {
            try {
                setExportLoading({ [key]: true })
                const getParams  = HistoryState?.tab?.[key]?.params
                const { applicationTime, updateTime, page, size, ...rest } = getParams || {}
                const [timeStart, timeEnd ] = applicationTime ?? []
                const params = {
                    ...rest,
                    	applicationTimeStart: timeStart ? +new Date(timeStart + ' 00:00:00') : null,
                        applicationTimeEnd: timeEnd ? +new Date(timeEnd + '  23:59:59') : null,
                        updateTimeStart: updateTime?.[0] ? +new Date(updateTime[0] + ' 00:00:00') : null,
                        updateTimeEnd: updateTime?.[1]?+new Date(updateTime[1] + ' 23:59:59') : null,
                }
				const param = {
					exportType: type,
					...(type == 1
						? {
								ids: selectedRowKeys[key]
						  }
						: {
                            pageQuery: params
						  })
                }
                OperationFactory.getApis(key)
				.exportPriceConsult(param)
					.then(res => {
						downloadFileFromStream(
							res.data,
							`价格咨询-(${getExportName(key)})-物料导出-${type == 1 ? '已选择' : '全部'}-${dayjs().format(
								'YYYY-MM-DD-HHmm'
							)}.xlsx`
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
	const navigateToApprove = (tabType: TabType , record: IConsultTableItem) => {
        navigate(`/consult/consult-price/${tabType}/approval`, {
			state: { businessKey: record.id, processInstanceId: record?.processInstanceId ,tabName: tabType, status: record.status}
		})
	}

        const createActionRenderer = useCallback((tabType: TabType) => {
            return {
                view: {
                    title: '查看',
                    permission: 'view',
                    func: (id: number, record: IConsultTableItem) =>
                        navigateToView(tabType, record, record.status === 21 ? 'consult' : 'inquiry')
                },
                approve: {
                    title: '审批单',
                    permission: 'approval',
                    func: (id: number, record: IConsultTableItem) => navigateToApprove(tabType, record)
                },
                progress: {
                    title: '审批进度',
                    permission: 'progress',
                    func: (id: number, record: IConsultTableItem) =>
                        setState({ open: true, showProgressName: true, processInstanceId: record.processInstanceId })
                }
            }
        }, [navigateToView]);
        const manageDependencies: React.FC<string> = key => {
		return (
			<Space size={16}>
				<Template open={!!selectedRowKeys?.[key]?.length}>
					已选择 <Typography.Link style={{fontWeight: 600}}>{selectedRowKeys?.[key]?.length} </Typography.Link>项
				</Template>
				<Form.Item name={'isOnlyMyApproval'} valuePropName="checked" initialValue={true}>
					<Checkbox>仅看待我审批</Checkbox>
				</Form.Item>
			</Space>
		)
	}
    const tabs: Partial<TabsProps> = useMemo(() => {
        return {
            items: consultPriceTabs.filter(i => getBtnJurisdiction(`/consult/consult-price/${i.key}`)).map(item => {
                return {
                    ...item,
                    query: {
                        properties:chooseSchema(item.key)
                    },
                    dependencies: manageDependencies(item.key),
                    scroll: { x: 2500 },
                    ref: tableRef,
                    actions: actions(item.key as TabType),
                    columns: columnsList(createActionRenderer(item.key as TabType), navigateToView, item.key),
                    onRequest: values => onRequest(item.key, values),
                    rowSelection: getBtnJurisdiction(`/consult/consult-price/${item.key}/export`) ?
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
                ref={tabsRef}
			/>
			<Progress
				open={state?.open}
				showProgressName={state?.showProgressName}
				processInstanceId={state?.processInstanceId}
				onClose={() => setState?.({ open: false })}
            />
            {importState.open &&
                <ImportModal
                    width={1120}
                    title={'审批-' + getExportName(importState.type)}
                    visible={importState.open}
                    template={{
                        api: OperationFactory.getApis(importState.type)?.getImportTemplate,
                        name: `价格咨询单-${getExportName(importState.type)}审批-导入模板`
                    }}
                    handleFile={OperationFactory.getApis(importState.type)?.getSuccessData}
                    downloadFailedFile={OperationFactory.getApis(importState.type).getFailRecord}
                    progressConfig={{
                        stopImport: OperationFactory.getApis(importState.type).stopUpload,
                        getImportProgress: OperationFactory.getApis(importState.type).getImportSummary
                    }}
                    getFinalResult={OperationFactory.getApis(importState.type)
                        .getFinalResult}
                    uploadConfig={{
                        accept: '.xlsx',
                        postName: 'file',
                        max: 1,
                        importFile: OperationFactory.getApis(importState.type).uploadFile,
                    
                    }}
                dbCheckConfig={{
                    columns: [{ title: '序号', dataIndex: 'id', width: 80, render: (_, __, idx) => idx + 1 },
                        { title: '询价单号', dataIndex: 'inquiryCode' },
                        { title: '审批动作', dataIndex: 'actionName'},
                        { title: '审批意见', dataIndex: 'approvalContent' },
                        { title: '财务部答复单价(元)', dataIndex: 'financeDeptRepliedPriceStr', render: (_) => Number(_)?.toFixed(2) },
                        { title: '业务部门财务答复单价(元)', dataIndex: 'businessDeptFinanceRepliedPriceStr', render: (_) => Number(_)?.toFixed(2) },
                        { title: '业务部门业务答复单价(元)', dataIndex: 'businessDeptBusinessRepliedPriceStr', render: (_) => Number(_)?.toFixed(2) },
                        ...importState.type !== 'uncoded' ? [
                            { title: '价格类型', dataIndex: 'priceTypeStr' },
                            { title: '核价日期', dataIndex: 'pricingFinishedDateStr', render: (_: number) => _ ? dayjs(_)?.format('YYYY-MM-DD') : '--' }
                        ] : []
                    ],
                    url: OperationFactory.getApis(importState.type).getImportDbCheck
                }}
                    columns={[
                        { title: '序号', dataIndex: 'id', width: 80, render: (_, __, idx) => idx + 1 },
                        { title: '询价单号', dataIndex: 'inquiryCode' },
                        { title: '导入情况', dataIndex: 'importStatus', render: (_: number) => _ == 1 ? '导入中': _==2? '导入成功':'导入失败'},
                        { title: '失败原因', dataIndex: 'failReason', render: (_) => _||'--'}
                    ]}
                resultOrder={{
                    3: 1, //'导入失败'
                    1: 2, //'导入中'
                    2: 3 //'导入成功'
                }}
                onClose={() => {
                    setImportState({ open: false, type: 'device' });
                    tableRef?.current?.tableInit?.()
                }}
            />}
		</>
	)
}
