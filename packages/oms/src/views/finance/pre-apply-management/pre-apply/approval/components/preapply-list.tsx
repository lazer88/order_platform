import modules from '../const.module.scss'
import HeadForm from '@/components/header-form'
import { useCallback, useRef, useState } from 'react'
import useMemoizedFn from 'ahooks/lib/useMemoizedFn'
import TableConfig from '@/components/table-config'
import { useLocation, useNavigate } from 'react-router-dom'
import { getBtnJurisdiction } from '@/utils'
import { Button, Dropdown, Form, message, Space, Table } from 'antd'
import { useRequest, useSetState } from 'ahooks'
import { getSummary, getTabColumns, todoTaskTest } from '../const'
import { MyDrawerProps } from '@/views/consult/consult-order/futures'
import CheckDrawer from '@shared/src/views/consult/consult-order/futures/approval'
import { PriceListProps, PriceListType } from '../../view/interface'
import { getSubmitFilter, priceListFormHead } from '../../view/config'
import ColumnRender from '@/views/finance/price-apply/components/column-render'
import { getPreMenuBtnList, menuBtnFillType, menuBtnType } from '../config'
import OperateModal from '@/views/finance/price-apply/components/operate-modal'
import { excelRoundType, ModalData } from '@/views/finance/price-apply/components/interface'
import { PreApplyListType } from '../interface'
import { getAdjustRowPrice, ModalTypeEnum } from '@/views/finance/price-apply/components/const'
import _ from 'lodash'


export default (props: PriceListProps) => {
	const { dict, detail, rowSelect, querySelect, todoTask, form, setRowSelect, setQuerySelect, loading } = props
	const headFormRef = useRef<any>(null)
	const { state } = useLocation()
    const navigate: any = useNavigate()

	const [modalData, setModalData] = useSetState<ModalData>({
		visible: false,
		operateType: '',
		commodityId: 0,
		loading: false,
		failData: {
			title: '编辑保存失败',
			msg: '此价格申请单已不存在',
			warningMsg: '保存失败，请检查！',
			table: undefined
		}
	})

	const headFormSubmit = useMemoizedFn((e: { model: string, code: string }) => {
		getSubmitFilter({ item: rowSelect ?? [], params: e }).then((res) => {
			setQuerySelect?.(res)
		})
	})

	const headFormReset = useMemoizedFn(() => {
		headFormRef.current?.current.resetFields()
		setQuerySelect?.({ showQuery: false, rowList: [] })
	})
	const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批 34是盾安的查看和审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1200
	})

    const toNavigate = useMemoizedFn((val) => {
        if (val.type === 5) {
            navigate('/admin/consult/consult-price/device/view', {
                state: {
                    id: val.id,
                    status: 90,
                    type: 'inquiry',
                    tabName: 'device',
                }
            })
        } else {
            navigate('/admin/consult/erlei-order', {
                state: {
                    id: val.id,
                    sysCRM: true,
                }
            })
        }
    })

	const columnsMerge = useCallback(() => {
		const param = {
			dict,
			// detail: { ...detail, sceneType: 1 },
			// todoTask: todoTaskTest,
			detail,
			todoTask,
			rowSelect,
			toNavigate,
		}
		const columns = getTabColumns(param)?.map((item: any) => {
			const { editTable, dataIndex, ...restProps } = item
			if (editTable) {
				return {
					...restProps,
					editTable,
					dataIndex,
					onCell: (record: Partial<any>, index: number) => {
						return {
							index,
							dataIndex,
							editTable,
							record,
							dict,
							detail,
							todoTask,
							// detail: { ...detail, sceneType: 1 },
							// todoTask: todoTaskTest,
						}
					}
				}
			}
			return item
		})

		return columns ?? []
	}, [detail, todoTask, dict,])

	const [resultData, setResultData] = useState<Omit<any, 'onOk'>>({
		visible: false,
		single: true,
		tableColumns: [
			{
				title: '商品型号',
				dataIndex: 'commodityModel',
				render: (text: string) => (text ? text : '--')
			},
			{
				title: '商品编号',
				dataIndex: 'commodityCode',
				render: (text: string) => (text ? text : '--')
			},
			{
				title: '生产用编码',
				dataIndex: 'productionCode',
				render: (text: string) => (text ? text : '--')
			},
			{
				title: '失败原因',
				dataIndex: 'failReason',
				render: (text: string) => (text ? text : '--')
			}
		],
		title: '批量操作结果'
	})

	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: []) => {
			setSelectedRowKey(selectedRowKeys)
		}
	}

	const [formValuesChangeAll, setFormValuesChangeAll] = useState<Record<string, PriceListType>>({})
	const getSummaryVal = async () => {
		const list = rowSelect?.map((i) => {
			if (formValuesChangeAll[i.key]) {
				return {
					...i,
					...formValuesChangeAll[i.key],
				}
			} else {
				return i
			}
		})
		setFormValuesChangeAll({})
		setRowSelect?.(list ?? [])
	}
	const { runAsync } = useRequest(getSummaryVal, {
		debounceWait: 500,
		manual: true
	})

	const onClose = useMemoizedFn(() => {
		setModalData({ visible: false, operateType: '' })
	})


	// 批量调整
	const batchDel = useMemoizedFn((val: excelRoundType, title: string, type: string) => {
		setModalData({ loading: true })
		const rowList: any[] = []
		const formRowList: Record<string, any> = {}
		const errorList: any[] = []
		rowSelect?.map((i: any) => {
			if (selectedRowKey.includes(i.key)) {
				if (type === 'default-standard' && !i.standardPrice) {
					errorList.push({ ...i, failReason: '商品没有基准价' })
					rowList.push(i)
					formRowList[i.key] = i
				} else {
					const list = getAdjustRowPrice(i, type, val, detail?.nature, title)
					rowList.push(list)
					formRowList[i.key] = list
				}
			} else {
				rowList.push(i)
				formRowList[i.key] = i
			}
		})
		if (querySelect?.showQuery) {
			setQuerySelect?.({
				showQuery: true,
				rowList: querySelect.rowList?.map((i: any) => {
					if (selectedRowKey.includes(i.key)) {
						const list = getAdjustRowPrice(i, type, val, detail?.nature, title)
						return list
					} else return i
				})
			})
		}
		form?.setFieldsValue(formRowList)
		setRowSelect?.(_.cloneDeep(rowList))
		if (errorList.length > 0) {
			setResultData({
				...resultData,
				visible: true,
				successCount: selectedRowKey?.length - errorList.length,
				failureCount: errorList.length,
				failList: errorList
			})
		}
		setModalData({ visible: false, operateType: '', loading: false })
	})
	const { menuBtnList, menuBtnFillList } = getPreMenuBtnList(detail?.sceneType, todoTask ?? {}, detail?.nature ?? 0)
	const getModal = useMemoizedFn((num: number, title: string, type: string) => {
		setModalData({
			num,
			visible: true,
			loading: false,
			operateType: ModalTypeEnum.NEW_BATCH_DEL,
			failData: {
				title
			},
			type
		})
	})


	return <>
		<div className={modules.headForm}>
			<HeadForm
				key={1}
				schema={priceListFormHead}
				submit={(e: { model: string, code: string }) => {
					headFormSubmit(e)
				}}
				reset={() => headFormReset()}
				ref={headFormRef}
				hasDivider={false}
				colon={false}
			></HeadForm>
		</div>
		<Space size={16} style={{ marginBottom: '16px' }}>
			{todoTask?.editableFieldTags?.includes('adjustPrice') ? (
				<Dropdown
					arrow
					trigger={['hover']}
					placement={'bottom'}
					menu={{
						items: menuBtnList,
						onClick: v => {
							if (selectedRowKey?.length > 0) {
								getModal(
									selectedRowKey.length,
									'调价',
									Object.keys(menuBtnType)[Number(v.key) - 1]
								)
							} else {
								message.error('请选择商品数据')
							}
						}
					}}
				>
					<Button type="primary">批量调价</Button>
				</Dropdown>
			) : null}
			{todoTask?.editableFieldTags?.includes('declarationType') ||
				todoTask?.editableFieldTags?.includes('resourceCategory') ? (
				<Dropdown
					arrow
					trigger={['hover']}
					placement={'bottom'}
					menu={{
						items: menuBtnFillList,
						onClick: v => {
							if (selectedRowKey?.length > 0) {
								getModal(
									selectedRowKey.length,
									'填写',
									Object.keys(menuBtnFillType)[Number(v.key) - 1]
								)
							} else {
								message.error('请选择商品数据')
							}
						}
					}}
				>
					<Button type="primary">批量填写</Button>
				</Dropdown>
			) : (
				<></>
			)}
		</Space>
		<Form
			form={form}
			onValuesChange={(changedValues, allValues) => {
				setFormValuesChangeAll({
					...formValuesChangeAll,
					...allValues
				})
				runAsync()
			}}
		>
			<TableConfig
				tableId={`pre-apply-${detail?.sceneType ?? ''}`}
				columns={columnsMerge()}
				virtual={rowSelect && rowSelect?.length > 20}
				dataSource={querySelect?.showQuery ? querySelect?.rowList : rowSelect}
				rowKey="key"
				rowSelection={
					todoTask?.taskId && (
						(todoTask?.editableFieldTags?.includes('adjustPrice') ||
							todoTask?.editableFieldTags?.includes('declarationType') ||
							todoTask?.editableFieldTags?.includes('resourceCategory'))) ? rowSelection as any : undefined
				}
				components={{
					body: {
						cell: ColumnRender
					}
				}}
				pagination={false}
				style={{ marginBottom: '10px' }}
				loading={loading}
				scroll={{ y: window.innerHeight - 350 }}
				summary={(currentData, columns) => {
					return getSummary({ columns, todoTask, state, detail, currentData })
				}}
			/>
		</Form>
		{/* 咨询单详情弹窗 */}
		{drawerConfig.open &&
			<CheckDrawer
				drawerConfig={drawerConfig}
				setDrawerConfig={setDrawerConfig}
				state={{ ...drawerConfig?.state }}
				getPageList={() => { }}
			></CheckDrawer>
		}
		<OperateModal
			{...modalData}
			// delSelect={() => { }}
			// getRemove={() =>{}}
			onClose={onClose}
			batchDel={batchDel}
		/>
	</>
} 