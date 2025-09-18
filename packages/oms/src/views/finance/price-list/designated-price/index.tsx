import React, { useEffect, useState, useRef, useMemo } from '@shared/deps/react'
import { Typography, Button, Table, message, Space, Switch, Popover } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks'
import { useNavigate } from 'react-router-dom'
import { ModalTypeEnum } from '../modal-type.enum'
import { getPriceList } from '@/api/finance/price-list'
import { getBtnJurisdiction, showStringByLength } from '@/utils'
import {
	ADJUST_STATUS_COLOR,
	getPriceListColumns,
	getSchema,
	OPERATE_PERMISS,
	PRICE_TYPE_ENUM,
	STATUS_COLOR
} from '../config'
import AuthWrapper from '@/components/auth-wrapper'
import { IHeaderState, ITableItem } from '../interface'
import OperateModal from '../components/operate-modal'
import AdjustPrice from './components/adjust-price'
import PriceListImport from '../components/price-list-import'
import Template from '@/components/template'
import { exportPriceList } from '../until'
import style from './../style.module.scss'
import TabTable from '@/components/table-render/tab-table'
import { TableRefProps } from '@/components/table-render/table/interface'
import { getParamsTime } from '../../price-apply/config'
interface Props {
	dict: Record<string, any>
}
const Index: React.FC<Props> = props => {
	const { dict } = props
	const navigate = useNavigate()
	const [adjustDrawer, setAdjustDrawer] = useSetState<{ open: boolean; id: number }>({ open: false, id: 0 })
	const [modalData, setModalData] = useSetState<{
		visible: boolean
		operateType: string
		num?: number
		id: number | number[]
		failData?: { type: string; context: string }
	}>({
		visible: false,
		operateType: '',
		id: 0
	})
	const [importModal, setImportModal] = useSetState({ open: false, priceType: 0, importType: 0 })
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [exportLoading, setExportLoading] = useState(false)
	const tableForm = useRef<TableRefProps>(null)

	//  新增
	const add = useMemoizedFn(() => {
		navigate('/admin/finance/price-list/designated-price/add')
	})

	//  操作方法
	const operateFun = (record: ITableItem, name: string) => {
		switch (name) {
			case '查看':
				navigate('/admin/finance/price-list/designated-price/view', { state: { id: record.id } })
				break
			case '编辑':
				navigate('/admin/finance/price-list/designated-price/edit', { state: { id: record.id } })
				break
			case '提交':
				setModalData({ id: record.id, visible: true, operateType: ModalTypeEnum.SUBMIT })
				break
			case '删除':
				setModalData({ id: record.id, visible: true, operateType: ModalTypeEnum.DELETE })
				break
			case '作废':
				setModalData({ id: record.id, visible: true, operateType: ModalTypeEnum.VOID })
				break
			case '禁用':
				setModalData({ id: record.id, visible: true, operateType: ModalTypeEnum.DISABLE })
				break
			case '启用':
				setModalData({ id: record.id, visible: true, operateType: ModalTypeEnum.START })
				break
			case '调整':
				setAdjustDrawer({ open: true, id: record.id })
				break
			case '审批单':
				navigate('/admin/finance/price-list/designated-price/approve', {
					state: {
						businessKey: record.id,
						processInstanceId: record.processInstanceId,
						path: '/finance/price-list'
					}
				})
				break
			default:
				break
		}
	}

	//  更新数据
	const updateData = () => {
		tableForm.current?.tableInit()
	}

	//  更新弹窗
	const updateModal = useMemoizedFn((obj: { type: string; context: string }) => {
		setModalData({ failData: obj, visible: true, operateType: ModalTypeEnum.OPERATE_FAIL })
	})

	const importPrice = useMemoizedFn(() => {
		setImportModal({ open: true, priceType: 3 })
	})

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: ITableItem[]) => {
			setSelectedRowKey(selectedRowKeys)
		}
	}

	const onRequest = useMemoizedFn(async params => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const { startTime, endTime, updateTime } = params ?? {}
			const handleParams = {
				...params,
				beginTimeFrom: startTime ? getParamsTime(startTime?.[0]) : null,
				beginTimeTo: startTime ? getParamsTime(startTime?.[1], true) : null,
				endTimeFrom: endTime ? getParamsTime(endTime?.[0]) : null,
				endTimeTo: endTime ? getParamsTime(endTime?.[1], true) : null,
				updatedTimeFrom: updateTime ? getParamsTime(updateTime?.[0]) : null,
				updatedTimeTo: updateTime ? getParamsTime(updateTime?.[1], true) : null,
			}
			delete handleParams.startTime
			delete handleParams.endTime
			delete handleParams.updateTime
			getPriceList({ ...handleParams, type: PRICE_TYPE_ENUM.DESIGNATED })
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	})

	const actions = useMemo(() => {
		return (
			<Space size={16}>
				<AuthWrapper permissionId={'/finance/price-list/designated-price/add'}>
					<Space size={16}>
						<Button type="primary" onClick={add}>
							<PlusOutlined />
							新增
						</Button>
						<Button type="primary" onClick={importPrice}>
							导入
						</Button>
					</Space>
				</AuthWrapper>
				<Template
					open={
						selectedRowKey.length > 0 && getBtnJurisdiction('/finance/price-list/designated-price/export')
					}
				>
					<Button
						type="primary"
						onClick={() =>
							exportPriceList(selectedRowKey as number[], PRICE_TYPE_ENUM.DESIGNATED, (val: boolean) =>
								setExportLoading(val)
							)
						}
						loading={exportLoading}
					>
						导出
					</Button>
				</Template>
			</Space>
		)
	}, [exportLoading, selectedRowKey, add, importPrice, exportPriceList])

	return (
		<>
			<div className={style.table}>
				<TabTable
					tableId="designated"
					ref={tableForm}
					actions={actions}
					query={{ properties: getSchema(dict, PRICE_TYPE_ENUM.DESIGNATED) }}
					columns={getPriceListColumns(operateFun, PRICE_TYPE_ENUM.DESIGNATED)}
					rowKey="id"
					scroll={{ x: 1600 }}
					rowSelection={{
						type: 'checkbox',
						...rowSelection
					}}
					onRequest={onRequest}
					onQueryChange={() => {
						setSelectedRowKey([])
					}}
				/>
			</div>
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				updateData={() => updateData()}
				updateModal={updateModal}
				priceType={3}
			/>
			<AdjustPrice
				open={adjustDrawer.open}
				onClose={() => setAdjustDrawer({ open: false })}
				dict={dict}
				id={adjustDrawer.id}
				updateData={updateData}
			/>
			<PriceListImport {...importModal} onClose={() => setImportModal({ open: false })} />
		</>
	)
}

export default Index
