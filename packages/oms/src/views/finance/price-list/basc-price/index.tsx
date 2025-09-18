import React, { useEffect, useState, useRef, useMemo } from '@shared/deps/react'
import { Schema } from '@/components/form-render'
import { Typography, Button, Table, message, Space, Switch, Popover, Dropdown } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useNavigate } from 'react-router-dom'
import AdjustPrice from './components/adjust-price/adjust-price'
import OperateModal from '../components/operate-modal'
import { ModalTypeEnum } from './../modal-type.enum'
import { getPriceList } from '@/api/finance/price-list'
import { getBtnJurisdiction, showStringByLength } from '@/utils'
import AuthWrapper from '@/components/auth-wrapper'
import { IConfirmModalData, IHeaderState, ITableItem } from './../interface'
import Template from '@/components/template'
import { getPriceListColumns, getSchema, PRICE_TYPE_ENUM } from '../config'
import PriceListImport from '../components/price-list-import'
import { exportPriceList } from '../until'
import style from './../style.module.scss'
import TabTable from '@/components/table-render/tab-table'
import { TableRefProps } from '@/components/table-render/table/interface'
import AdjustCoefficient from './components/adjust-coefficient'
import AdjustCustomer from './components/adjust-customer'
import { getParamsTime } from '../../price-apply/config'

interface Props {
	dict: Record<string, any>
}

const Index: React.FC<Props> = props => {
	const { dict } = props
	const navigate = useNavigate()
	const [openAdjustPrice, setOpenAdjustPrice] = useSetState<{
		open: boolean
		id: number
		productLineValue: number
		businessClassification: number
	}>({
		open: false,
		id: 0,
		productLineValue: 0,
		businessClassification: 0
	})
	const [modalData, setModalData] = useSetState<IConfirmModalData>({
		visible: false,
		operateType: '',
		id: 0
	})
	const [openAdjustCoeffcient, setOpenAdjustCoefficent] = useSetState<{
		open: boolean
		id: number
	}>({
		open: false,
		id: 0
	})
	const [openAdjustCustomer, setOpenAdjustCustomer] = useSetState<{
		open: boolean
		id: number
	}>({
		open: false,
		id: 0
	})
	const [importModal, setImportModal] = useSetState({ open: false, priceType: 0, importType: 0 })
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [exportLoading, setExportLoading] = useState(false)
	const tableForm = useRef<TableRefProps>(null)

	//  新增
	const add = (businessClassification?: number) => {
		navigate('/admin/finance/price-list/basc-price/add', {
			state: { businessClassification: businessClassification }
		})
	}

	//  操作方法
	const operateFun = (record: ITableItem, name: string) => {
		switch (name) {
			case '查看':
				navigate('/admin/finance/price-list/basc-price/view', { state: { id: record.id } })
				break
			case '编辑':
				navigate('/admin/finance/price-list/basc-price/edit', {
					state: { id: record.id, businessClassification: record?.businessClassification }
				})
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
			// case '调整':
			// 	setOpenDrawer({ open: true, id: record.id })
			// 	break
			case '审批单':
				navigate('/admin/finance/price-list/basc-price/approve', {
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

	const handleClickDropMenu = useMemoizedFn((key: string) => {
		switch (key) {
			case '1':
				add()
				break
			case '2':
				add(2)
				break
			default:
				break
		}
	})

	const handleClickImport = useMemoizedFn((key: string) => {
		setImportModal({ open: true, importType: Number(key), priceType: PRICE_TYPE_ENUM.BASIC })
	})

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: ITableItem[]) => {
			setSelectedRowKey(selectedRowKeys)
		}
	}

	const onRequest = useMemoizedFn(async params => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const { startTime, commodityCodeAllLike, commodityModelAllLike, endTime, updateTime } = params ?? {}
			const handleParams = {
				...params,
				//  商品型号和商品编码只能输入5-100,不进行筛选时字段不传
				commodityCodeAllLike: commodityCodeAllLike ? commodityCodeAllLike : void 0,
				commodityModelAllLike: commodityModelAllLike ? commodityModelAllLike : void 0,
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
			getPriceList({ ...handleParams, type: PRICE_TYPE_ENUM.BASIC })
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	})

	const actions = useMemo(() => {
		return (
			<Space size={16}>
				<AuthWrapper permissionId={'/finance/price-list/basc-price/add'}>
					<Space size={16}>
						<Dropdown
							menu={{
								items: [
									{ label: '基准价', key: '1' },
									{ label: '二类基准价', key: '2' }
								],
								onClick: v => handleClickDropMenu(v.key)
							}}
						>
							<Button type="primary">
								<PlusOutlined />
								新增
							</Button>
						</Dropdown>
						<Dropdown
							menu={{
								items: [
									{ label: '基准价', key: '1' },
									{ label: '二类基准价', key: '2' }
								],
								onClick: v => handleClickImport(v.key)
							}}
						>
							<Button type="primary">导入</Button>
						</Dropdown>
					</Space>
				</AuthWrapper>
				<Template
					open={selectedRowKey.length > 0 && getBtnJurisdiction('/finance/price-list/basc-price/export')}
				>
					<Button
						type="primary"
						onClick={() =>
							exportPriceList(selectedRowKey as number[], PRICE_TYPE_ENUM.BASIC, (val: boolean) =>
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
	}, [selectedRowKey, exportLoading, setExportLoading, handleClickDropMenu, handleClickImport, exportPriceList])

	const handleAdjustClickDropMenu = useMemoizedFn((key: string, record: ITableItem) => {
		const { id, productLineValue, businessClassification } = record
		switch (key) {
			case '1':
				setOpenAdjustPrice({ open: true, id, productLineValue, businessClassification })
				break
			case '2':
				setOpenAdjustCoefficent({ open: true, id })
				break
			case '3':
				setOpenAdjustCustomer({ open: true, id })
				break
			default:
				break
		}
	})

	return (
		<>
			<div className={style.table}>
				<TabTable
					tableId="basic"
					ref={tableForm}
					actions={actions}
					query={{ properties: getSchema(dict, PRICE_TYPE_ENUM.BASIC) }}
					columns={getPriceListColumns(operateFun, PRICE_TYPE_ENUM.BASIC, handleAdjustClickDropMenu)}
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
			<AdjustPrice
				openDrawer={openAdjustPrice.open}
				onClose={() => setOpenAdjustPrice({ open: false })}
				id={openAdjustPrice.id}
				dict={dict}
				updateData={updateData}
				businessClassification={openAdjustPrice.businessClassification}
				productLineValue={openAdjustPrice.productLineValue}
			/>
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				updateData={updateData}
				updateModal={updateModal}
				priceType={PRICE_TYPE_ENUM.BASIC}
			/>
			<PriceListImport {...importModal} onClose={() => setImportModal({ open: false })} />
			<AdjustCoefficient
				openDrawer={openAdjustCoeffcient.open}
				onClose={() => setOpenAdjustCoefficent({ open: false })}
				id={openAdjustCoeffcient.id}
				updateData={updateData}
			/>
			<AdjustCustomer
				openDrawer={openAdjustCustomer.open}
				onClose={() => setOpenAdjustCustomer({ open: false })}
				priceId={openAdjustCustomer.id}
				updateData={updateData}
			/>
		</>
	)
}

export default Index
