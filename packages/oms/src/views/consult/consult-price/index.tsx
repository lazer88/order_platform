import { useDebounceFn, useSetState } from '@shared/deps/ahooks'
import { Button, Dropdown, message } from '@shared/deps/antd'
import { useMemo, useRef, useState , useContext, useCallback} from '@shared/deps/react'
import { useLocation, useNavigate } from 'react-router-dom'
import dayjs from '@shared/deps/dayjs'
import { downloadFileFromStream, getBtnJurisdiction, getDictInfo } from '@/utils'
import { IConsultTableItem } from '@/interface/price-consult'
import { chooseSchema, columnsList, consultPriceTabs, getExportName } from './config'
import TableRender, { TableRefProps, TableContext, TabsProps } from '@/components/table-render'
import Progress from '@/views/approval/components/progress'
import OperationFactory, { TabType } from './operationFactory'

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

const dict = await getDictInfo('consult_order_price_status')

export default () => {
    const navigate: any = useNavigate()
    const { tableInit } = useContext(TableContext)
    const tabsRef = useRef<TableRefProps>(null)
    const { state: HistoryState } = useLocation()
    const [activeTab, setActiveTab] = useState<TabType>('device')
	const form = useRef<TableRefProps>(null)
	const [state, setState] = useState<
		Partial<{
			open: boolean
			showProgressName: boolean
			processInstanceId: string
		}>
	>()
	const [exportLoading, setExportLoading] = useSetState<Record<string, boolean>>({
            'device': false,
            'coded': false,
            'uncoded': false,
        })
	const [selectedRowKeys, setSelectedRowKeys] =useSetState<Record<string, React.Key[]>>({})
	
    const navigateToView =useCallback( (tabType: TabType, record: Partial<IConsultTableItem>, type: string) => {
		navigate(`/admin/consult/consult-price/${tabType}/view`, { state: { id: record.id, type: type, status: record.status ,tabName: tabType} })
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

	const actions = (key: string) => {
		return [
			{
				type: 'html',
				src: `${location.pathname.replaceAll('/admin', '')}/${key}/export`,
				children: (
					<Dropdown menu={{items: items(key) }}>
						<Button type="primary" loading={exportLoading[key]?? false}>
							物料导出
						</Button>
					</Dropdown>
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
                const index = key === 'device' ? 0 : key === 'coded' ?1:2
                const { getParams } = tabsRef.current?.itemsRef[index]?.current ?? {}
                const { applicationTime, page, size, ...rest } = getParams?.() || {}
                const [timeStart, timeEnd] = applicationTime ?? []
                const params = {
                    ...rest,
                    applicationTimeStart: timeStart ? new Date(timeStart) : void 0,
                    applicationTimeEnd: timeEnd ? new Date(timeEnd) : void 0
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
        navigate(`/admin/consult/consult-price/${tabType}/approval`, {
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
    
    const tabs: Partial<TabsProps> = useMemo(() => {
        return {
            onChange: (e )=> setActiveTab(e as TabType),
            items: consultPriceTabs.filter(i => getBtnJurisdiction(`/consult/consult-price/${i.key}`)).map(item => {
                return {
                    ...item,
                    query: {
                        properties:chooseSchema
                    },
                    scroll: { x: 2500 },
                    actions: actions(item.key),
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
		</>
	)
}
