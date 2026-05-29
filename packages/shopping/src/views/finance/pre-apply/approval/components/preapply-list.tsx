import modules from '../const.module.scss'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { PreapplyListProps, PreApplyListType } from "../interface"
import HeadForm from '@/components/header-form'
import { useCallback, useRef, useState } from 'react'
import useMemoizedFn from 'ahooks/lib/useMemoizedFn'
import TableConfig from '@/components/table-config'
import { useLocation } from 'react-router-dom'
import { getBtnJurisdiction } from '@/utils'
import { Button, Dropdown, Form, message, Space, Table } from 'antd'
import { useRequest, useSetState } from 'ahooks'
import CheckDrawer from '@/views/consult/consult-order/delivery/order-delivery/components/check-drawer'
import { IConsultFobListItem } from '@/interface/consult-order'
import { getSubmitFilter, priceListFormHead } from '../../view/config'
// import { getSummary } from '../config'
import { getSummary, getTabColumns, todoTaskTest } from '../const'
import ColumnRender from '@/views/finance/price-apply/components/column-render/index'
import { getPreMenuBtnList, menuBtnFillType, menuBtnType } from '../config'
import { excelRoundType, ModalData } from '@/views/finance/price-apply/components/interface'
import { getAdjustRowPrice, ModalTypeEnum } from '@/views/finance/price-apply/components/const'
import OperateModal from '@/views/finance/price-apply/components/operate-modal'
import _ from 'lodash'
import { useNavigate } from "react-router-dom"
import { tabColumnsResultToShoose } from '@shared/src/views/price-apply/config'


export default (props: PreapplyListProps) => {
	const { dict, detail, todoTask, rowSelect, setRowSelect, querySelect, setQuerySelect, loading, form } = props
    const navigate: any = useNavigate()
	const headFormRef = useRef<any>(null)

	const [checkState, setCheckState] = useSetState<{
		open: boolean
		data: Pick<IConsultFobListItem, 'id' | 'consultType'> | undefined
	}>({
		open: false,
		data: undefined
	})

	const [modalData, setModalData] = useSetState<ModalData>({
		visible: false,
		operateType: '',
		commodityId: 0,
		loading: false,
		type: '',
		failData: {
			title: '编辑保存失败',
			msg: '此价格申请单已不存在',
			warningMsg: '保存失败，请检查！'
		}
	})

	const headFormSubmit = useMemoizedFn((e: { model: string, code: string }, rowSelect?: any) => {
		getSubmitFilter({ item: rowSelect ?? [], params: e }).then((res) => {
			setQuerySelect?.(res)
		})
	})

	const headFormReset = useMemoizedFn(() => {
		headFormRef.current?.current.resetFields()
		setQuerySelect?.({ showQuery: false, rowList: [] })
	})

	const columnsMerge = useCallback(() => {
		const param = {
			rowSelect,
			detail,
			dict,
			todoTask,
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
							detail,
							dict,
						}
					}
				}
			}
			return item
		})

		return columns ?? []
	}, [detail, todoTask, dict,])


	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])

	const rowSelection: any = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: []) => {
			setSelectedRowKey(selectedRowKeys)
		}
	}
	// 同步数据
	const getSummaryVal = async () => {
		const list = rowSelect?.map((i: PreApplyListType) => {
			if (formValuesChangeAll[i.key]) {
				if (formValuesChangeAll[i.key].purchasePrice) {
					return {
						...i,
						...formValuesChangeAll[i.key],
						estimatePurchasePrice: formValuesChangeAll[i.key].purchasePrice,
						formalPurchasePrice: formValuesChangeAll[i.key].purchasePrice
					}
				} else {
					return {
						...i,
						...formValuesChangeAll[i.key],
					}
				}
			} else {
				return i
			}
		})
		setFormValuesChangeAll({})
		setRowSelect(list)
	}
	const [formValuesChangeAll, setFormValuesChangeAll] = useState<Record<string, PreApplyListType>>({})
	const { runAsync } = useRequest(getSummaryVal, {
		debounceWait: 500,
		manual: true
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

	// 操作成功
	const onClose = useMemoizedFn(() => {
		setModalData({ visible: false, operateType: '', num: undefined, loading: false })
	})

	// 批量调整
	const batchDel = useMemoizedFn((val: excelRoundType, title: string, type: string) => {
		setModalData({ loading: true })
		const rowList: PreApplyListType[] = []
		const formRowList: Record<string, PreApplyListType> = {}
		const errorList: PreApplyListType[] = []
		rowSelect?.map((i: PreApplyListType) => {
			if (selectedRowKey.includes(i.key)) {
				if (type === 'default-standard' && !i.standardPrice) {
					errorList.push({ ...i, failReason: '商品没有基准价' })
					rowList.push(i)
					formRowList[i.key] = i
				} else {
					const list = getAdjustRowPrice(i as any, type, val, detail?.nature, title)
					rowList.push(list as any)
					formRowList[i.key] = list as any
				}
			} else {
				rowList.push(i)
				formRowList[i.key] = i
			}
		})
		if (querySelect.showQuery) {
			headFormSubmit(querySelect.params ?? {}, rowList)
		}
		form?.setFieldsValue(formRowList)
		setRowSelect(_.cloneDeep(rowList))
		if (errorList.length > 0) {
			setModalData({
				visible: true,
				operateType: ModalTypeEnum.RESULT,
				loading: false,
				failData: {
					title: '批量操作结果',
					Successes: selectedRowKey?.length - errorList.length,
					Failures: errorList.length ?? 0,
					tableContent:
						errorList.length > 0 ? (
							<Table
								columns={tabColumnsResultToShoose}
								dataSource={errorList}
								rowKey="id"
								pagination={false}
							></Table>
						) : (
							<></>
						)
				}
			})
		} else {
			setModalData({ visible: false, operateType: '', loading: false })
		}
	})

	const toNavigate = useMemoizedFn((val) => {
		if (val.type === 5) {
			navigate(toPath('/consult/consult-price/device/view'), {
				state: {
					id: val.id,
					status: 90,
					type: 'inquiry',
					tabName: 'device',
				}
			})
		} else {
			navigate(toPath('/consult/consult-second-order'), {
				state: {
					id: val.id,
					sysCRM: true,
				}
			})
		}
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
		<div
			style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}
		>
			<Space size={16}>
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
			<div style={{ marginLeft: 'auto', color: '#666666' }}>
				{
					selectedRowKey.length > 0 && <>
						已选择<span style={{ color: '#503FA6' }}>{selectedRowKey.length}</span>项
					</>
				}
			</div>
		</div>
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
				// 调整单价/申报类型/资源品类
				rowSelection={todoTask?.taskId && (todoTask?.editableFieldTags?.includes('adjustPrice') ||
					todoTask?.editableFieldTags?.includes('declarationType') ||
					todoTask?.editableFieldTags?.includes('resourceCategory'))
					? rowSelection
					: undefined
				}
				// rowSelection={rowSelection}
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
					return getSummary({ columns, currentData, todoTask, })
				}}
			/>
		</Form>
		<OperateModal
			{...modalData}
			// delSelect={() => { }}
			// getRemove={() =>{}}
			onClose={onClose}
			batchDel={batchDel}
		/>
		{/* 咨询单详情弹窗 */}
		<CheckDrawer
			onClose={() =>
				setCheckState({
					open: false,
					data: undefined
				})
			}
			data={checkState.data}
			open={checkState.open}
		></CheckDrawer>
	</>
} 