import React, { useState, useRef, useMemo, FC } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Button, Space, Select, SelectProps, Input, message } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { useDebounceFn, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useNavigate } from 'react-router-dom'
import { ModalTypeEnum } from '../modal-type.enum'
import { checkShelfReady, checkStandardPriceReady, getListCommodityKey, getPriceList, submitPrice } from '@/api/finance/price-list'
import { getBtnJurisdiction, } from '@/utils/common'
import {
	getFailData,
	getPriceListColumns,
	getSchema,
	PRICE_TYPE_ENUM,
	PRICE_TYPE_NAME,
} from '../config'
import AuthWrapper from '@/components/auth-wrapper'
import { IFailModalData, ITableItem } from '../interface'
import OperateModal from './components/table-operate-modal'
import AdjustPrice from './components/adjust-price/adjust-price'
import AdjustCustomer from './components/adjust-customer/index'
import PriceListImport from '../components/price-list-import'
import Template from '@/components/template'
import { exportPriceList } from '../until'
import style from './../style.module.scss'
import TabTable from '@/components/table-render/tab-table'
import { TableRefProps } from '@/components/table-render/table/interface'
import CommodityFailModal from '../components/commodity-fail-modal'
import { getParamsTime } from '../../price-apply/config'
interface Props {
	dict: Record<string, any>
}

interface IProps extends Omit<SelectProps, 'value'> {
	addons?: any
	value?: [number | undefined, number | undefined]
}
const Index: React.FC<Props> = props => {
	const { dict } = props
	const navigate = useNavigate()
	const [openAdjustPrice, setOpenAdjustPrice] = useSetState<{
		open: boolean
		id: number
		productLineValue: number
		businessClassification: number
		customerScopeConfig: number
	}>({
		open: false,
		id: 0,
		productLineValue: 0,
		businessClassification: 0,
		customerScopeConfig: 0
	})
	const [openAdjustCustomer, setOpenAdjustCustomer] = useSetState<{
		open: boolean
		id: number
	}>({
		open: false,
		id: 0
	})
	const [modalData, setModalData] = useSetState<{
		visible: boolean
		operateType: string
		num?: number
		id: number | number[]
		onNext?: (props: { failData: { context: string } }) => void
		failData?: { name?: string, failMsg?: string, type: string; data?: JSX.Element, context: string }
	}>({
		visible: false,
		operateType: '',
		id: 0
	})
	const [failModalData, setFailModalData] = useSetState<IFailModalData>({
		visible: false,
		title: '',
		tipTitle: '',
		warnMsg: '',
		tipContext: '',
		failList: [],
		type: 'commodity'
	})
	const [importModal, setImportModal] = useSetState({ open: false, priceType: 0, importType: 0 })
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [exportLoading, setExportLoading] = useState(false)
	const tableForm = useRef<TableRefProps>(null)

	//  新增
	const add = useMemoizedFn(() => {
		navigate(toAdminPath('/finance/price-list/rebate-price/add'))
	})

	//  操作方法
	const operateFun = (record: ITableItem, name: string) => {
		switch (name) {
			case '查看':
				navigate(toAdminPath('/finance/price-list/rebate-price/view'), { state: { id: record.id } })
				break
			case '编辑':
				navigate(toAdminPath('/finance/price-list/rebate-price/edit'), { state: { id: record.id } })
				break
			case '提交':
				setModalData({
					id: record.id,
					visible: true,
					operateType: ModalTypeEnum.SUBMIT,
					failData: { type: 'rebateSubmit', context: '' },
					onNext: (props: { failData: { context: string } }) => {
						getListCommodityKey(record.id).then(res => {
							checkCommodity({ list: res.data, type: 'standard', id: record.id })
						})
					}
				})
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
			case '审批单':
				navigate(toAdminPath('/finance/price-list/rebate-price/approve'), {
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

	// 检查商品
	const checkCommodity = (props: { list: { commodityId: number, productionCodeId: number }[], type: string, id: number }) => {
		const { list, type, id } = props
		setModalData({ visible: false, failData: { type: '', name: '', failMsg: '', data: <></>, context: '' } })
		const setSubmitPrice = () => submitPrice({ priceId: id, type: PRICE_TYPE_ENUM.REDATE })
			.then((res: any) => {
				if (res.data.result) {
					message.success(`${PRICE_TYPE_NAME[PRICE_TYPE_ENUM.REDATE]}提交成功`)
					updateData && updateData()
				} else {
					setFailModalData({
						visible: true,
						tipTitle: '提交价格表',
						tipContext: res.data.failMsg,
						warnMsg: '操作失败，请检查！',
						failList: res.data.commodityFailList
							? res.data.commodityFailList
							: res.data.applicationScopeFailList,
						type: res.data.commodityFailList ? 'commodity' : 'customer'
					})
				}
			})
			.catch(err => {
				if (err.response?.data?.popupType == 2) {
					updateModal && updateModal({ type: '提交', context: err.response.data.msg })
				}
			})
		type === 'standard' && checkStandardPriceReady(list).then(res => {
			if (res.data.result) {
				checkCommodity({ list, type: 'shelf', id })
			} else {
				const data = getFailData(res.data)
				setModalData({
					visible: true,
					operateType: ModalTypeEnum.OPERATE_FAIL_TABLE_NEXT,
					failData: {
						type: '提交确认',
						name: '提交价格表',
						failMsg: res.data.failMsg,
						data: data,
						context: JSON.stringify(props)
					},
					onNext: (props: { failData: { context: string } }) => {
						const val = JSON.parse(props?.failData?.context ?? '')
						checkCommodity({ ...val, type: 'shelf' })
					}
				})
			}
		})
		type === 'shelf' && checkShelfReady(list).then(res => {
			if (res.data.result) {
				setSubmitPrice()
			} else {
				const data = getFailData(res.data)
				setModalData({
					visible: true,
					operateType: ModalTypeEnum.OPERATE_FAIL_TABLE_NEXT,
					failData: {
						type: '提交确认',
						name: '提交价格表',
						failMsg: res.data.failMsg,
						data: data,
						context: JSON.stringify(props)
					},
					onNext: (props: { failData: { context: string } }) => {
						setModalData({ visible: false })
						setTimeout(() => {
							setSubmitPrice()
						}, 300);
					}
				})
			}
		})
	}
	//  更新数据
	const updateData = () => {
		tableForm.current?.tableInit()
	}

	//  更新弹窗
	const updateModal = useMemoizedFn((obj: { type: string; context: string }) => {
		setModalData({ visible: false })
		setTimeout(() => {
			setModalData({ visible: true, failData: obj, operateType: ModalTypeEnum.OPERATE_FAIL })
		}, 300);
	})

	const importPrice = useMemoizedFn(() => {
		setImportModal({ open: true, priceType: 4, importType: 6 })
	})

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: ITableItem[]) => {
			setSelectedRowKey(selectedRowKeys)
		}
	}
	const filteredObj = (obj: any) => Object.fromEntries(
		Object.entries(obj).filter(([key, value]) => (value !== '' && value !== null))
	)

	const onRequest = useMemoizedFn(async params => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const { startTime, endTime, updateTime, customerScopeList, ...rest } = params ?? {}
			const [beginTimeFrom, beginTimeTo] = startTime ?? []
			const [endTimeFrom, endTimeTo] = endTime ?? []
			const [updatedTimeFrom, updatedTimeTo] = updateTime ?? []
			const [customerScopeConfig, customerNameAllLike] = customerScopeList ?? []
			const handleParams = {
				...rest,
				beginTimeFrom: getParamsTime(beginTimeFrom),
				beginTimeTo: getParamsTime(beginTimeTo, true),
				endTimeFrom: getParamsTime(endTimeFrom),
				endTimeTo: getParamsTime(endTimeTo, true),
				updatedTimeFrom: getParamsTime(updatedTimeFrom),
				updatedTimeTo: getParamsTime(updatedTimeTo, true),
				customerScopeConfig,
				customerNameAllLike
			}
			if (customerScopeList) {
				tableForm.current?.setValueByPath?.('customerScopeList', customerScopeList)
			}
			getPriceList({ ...filteredObj(handleParams), type: PRICE_TYPE_ENUM.REDATE })
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	})

	const { run: fnExportPriceList } = useDebounceFn(() => {
		exportPriceList(selectedRowKey as number[], PRICE_TYPE_ENUM.REDATE, (val: boolean) =>
			setExportLoading(val)
		)
	}, { wait: 500 })

	const actions = useMemo(() => {
		return (
			<Space size={16}>
				<AuthWrapper permissionId={'/finance/price-list/rebate-price/add'}>
					<Button type="primary" onClick={add}>
						<PlusOutlined />
						新增
					</Button>
				</AuthWrapper>
				<AuthWrapper permissionId={'/finance/price-list/rebate-price/import'}>
					<Button type="primary" onClick={importPrice}>
						导入
					</Button>
				</AuthWrapper>
				<Template
					open={
						selectedRowKey.length > 0 && getBtnJurisdiction('/finance/price-list/rebate-price/export')
					}
				>
					<Button
						type="primary"
						onClick={fnExportPriceList}
						loading={exportLoading}
					>
						导出
					</Button>
				</Template>
			</Space>
		)
	}, [exportLoading, selectedRowKey, add, importPrice, exportPriceList])

	const customerScopeList: FC<IProps> = ({ addons, value, onChange, ...props }) => {
		const [sel = undefined, inp = undefined] = Array.isArray(value) ? [...value] : []
		const show_input = Number(sel) === 2
		return <div style={{ width: '100%' }}>
			<Select
				{...props}
				value={sel}
				onChange={(e) => {
					addons?.setValueByPath?.(addons?.dataPath, [e, undefined])
				}}
				options={dict.map?.commodity_price_customer_scope_config}
				placeholder="请选择客户范围"
				style={{ width: 120 }}
			>
			</Select>
			<Input
				value={inp}
				disabled={!show_input}
				placeholder='请输入'
				style={{ width: 'calc(100% - 128px)', marginLeft: 8 }}
				onChange={(e) => {
					addons?.setValueByPath?.(addons?.dataPath, [sel, e.target.value])
				}}
			>
			</Input>
		</div>
	}
	const handleAdjustClickDropMenu = useMemoizedFn((key: string, record: ITableItem) => {
		const { id, productLineValue, businessClassification, customerScopeConfig } = record
		switch (key) {
			case '1':
				setOpenAdjustPrice({
					open: true,
					id,
					productLineValue,
					businessClassification,
					customerScopeConfig
				})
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
					tableId="rebate"
					rowKey="id"
					ref={tableForm}
					scroll={{ x: 1600 }}
					actions={actions}
					query={{
						properties: getSchema(dict, PRICE_TYPE_ENUM.REDATE),
						widgets: { customerScopeList }
					}}
					columns={getPriceListColumns(operateFun, PRICE_TYPE_ENUM.REDATE, handleAdjustClickDropMenu)}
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
			{
				modalData.visible &&
				<OperateModal
					{...modalData}
					onClose={() => setModalData({ visible: false, operateType: '' })}
					updateData={() => updateData()}
					updateModal={updateModal}
					priceType={4}
				/>
			}
			<AdjustPrice
				openDrawer={openAdjustPrice.open}
				onClose={() => setOpenAdjustPrice({ open: false })}
				id={openAdjustPrice.id}
				dict={dict}
				updateData={updateData}
				businessClassification={openAdjustPrice.businessClassification}
			/>
			<AdjustCustomer
				openDrawer={openAdjustCustomer.open}
				onClose={() => setOpenAdjustCustomer({ open: false })}
				priceId={openAdjustCustomer.id}
				updateData={updateData}
			/>
			<PriceListImport {...importModal} onClose={() => setImportModal({ open: false })} />
			<CommodityFailModal {...failModalData} onCancel={() => setFailModalData({ visible: false })} />
		</>
	)
}

export default Index
