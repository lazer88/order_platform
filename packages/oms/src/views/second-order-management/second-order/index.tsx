import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { message, Modal, Table } from '@shared/deps/antd'
import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks'

import HeadForm from '@/components/header-form'
import Progress from '@/views/approval/components/progress'
import {
	getOrderPage,
	getPageListProductionInfo,
	secondCategoryOrderInfoPage,
	updateProductionInfo
} from '@/api/order-management/order/list'
import dayjs from '@shared/deps/dayjs'
import lodash, { isNumber } from '@shared/deps/lodash'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import { DataType, formInputList, getColumns } from '@/views/order-management/order/const'
import Drawer from '@/components/drawer'
import { Button } from 'antd/lib'
import { getSchema, maintenanceColumns, OrderDataType } from './config'
import FormRender, { FormInstance } from '@/components/form-render'

interface TMaintenanceModal {
	open: boolean
	loading: boolean
	record?: DataType
	page: number
	size: number
	total: number
}
export const initCreatedTime = [
	dayjs().subtract(30, 'days').format('YYYY-MM-DD'),
	dayjs().endOf('day').format('YYYY-MM-DD')
]
export default function index() {
	const navigate = useNavigate()
	const tableForm = useRef<TableRefProps>(null)
	const formRef = useRef<FormInstance>(null)
	const [maintenanceModal, setMaintenanceModal] = useSetState<TMaintenanceModal>({
		open: false,
		loading: false,
		record: void 0,
		page: 1,
		size: 20,
		total: 0
	})
	const [schedulingModal, setSchedulingModal] = useSetState<{
		open: boolean
		ids: number[] | React.Key[]
		record?: OrderDataType
	}>({
		open: false,
		ids: []
	})
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [tableData, setTableData] = useState([])
	const permission = 'second-'

	const [progressState, setProgressState] = useSetState({
		open: false,
		showProgressName: false,
		processInstanceId: ''
	})
	useEffect(() => {
		if (maintenanceModal.open) {
			getOrderPages()
		} else {
			setSelectedRowKeys([])
			setSchedulingModal({ open: false, ids: [] })
			formRef.current?.resetFields()
		}
	}, [maintenanceModal.open, maintenanceModal.page, maintenanceModal.size])
	useEffect(() => {
		if (!schedulingModal.open) {
			formRef.current?.resetFields()
		} else {
			console.log(schedulingModal)
			let record = schedulingModal?.record
			formRef.current?.setValues({
				productionScheduleDate: record?.productionScheduleDate
					? dayjs(record?.productionScheduleDate).format('YYYY-MM-DD')
					: null,
				expectedFinishTime: record?.expectedFinishTime
					? dayjs(record?.expectedFinishTime).format('YYYY-MM-DD')
					: null,
				completionStatus: record?.completionStatus ? record?.completionStatus?.toString() : '1'
			})
		}
	}, [schedulingModal.open, formRef.current])
	const onRequest = useMemoizedFn(values => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const newParams = lodash.cloneDeep(values)
			console.log('newParams', newParams, values)

			if (!('createdTime' in newParams)) {
				newParams['createdTime'] = initCreatedTime
			}
			if (newParams.createdTime) {
				newParams.beginCreatedTime = isNumber(newParams?.createdTime[0])
					? newParams?.createdTime[0]
					: dayjs(newParams?.createdTime[0] + ' 00:00:00').valueOf()
				newParams.lastCreatedTime = isNumber(newParams?.createdTime[1])
					? newParams?.createdTime[1]
					: dayjs(newParams?.createdTime[1] + ' 23:59:59').valueOf()
				delete newParams.createdTime
			}
			if (newParams.approvalPassTime) {
				newParams.beginApprovalPassTime = newParams?.approvalPassTime[0]
				newParams.lastApprovalPassTime = newParams?.approvalPassTime[1]
				delete newParams.approvalPassTime
			}
			delete newParams.orderType
			secondCategoryOrderInfoPage(newParams)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	})

	const goAction = (id: number) => {
		navigate(`/${permission}order-management/${permission}order/detail`, {
			state: { businessKey: id, status: 2 }
		})
	}
	const goApprove = (record: DataType) => {
		const { id, processInstanceId } = record
		navigate(`/${permission}order-management/${permission}order/approve`, {
			state: { businessKey: id, status: 1, processInstanceId }
		})
	}
	const approveProgress = (record: DataType) => {
		if (record?.processInstanceId) {
			setProgressState({ open: true, showProgressName: false, processInstanceId: record?.processInstanceId })
		} else {
			message.error('当前单据没有审批流')
		}
	}
	const getOrderPages = async () => {
		setMaintenanceModal({ loading: true })
		let { data } = await getPageListProductionInfo({ ...maintenanceModal, id: maintenanceModal?.record?.id })
		console.log(data)
		setTableData(data.records)
		setMaintenanceModal({ total: data.total, loading: false })
	}
	const maintenanceFn = (record: DataType) => {
		console.log('打开维护排产信息')
		setMaintenanceModal({
			open: true,
			record: record
		})
	}
	const handleMaintenance = useMemoizedFn((record: OrderDataType) => {
		console.log(record, formRef)
		setSchedulingModal({ open: true, ids: [record.id], record: record })
	})

	const submit = async () => {
		formRef.current
			?.validateFields()
			.then(async res => {
				console.log('res', res, schedulingModal)
				let params = schedulingModal?.ids?.map(val => {
					return {
						id: val,
						...res
					}
				})
				console.log(params)
				let result = await updateProductionInfo(params)
				console.log(result, params)
				message.success('排产信息更新成功')
				setSchedulingModal({ open: false })
				getOrderPages()
			})
			.catch(err => {
				console.log(err)
			})
	}
	const rowSelection = {
		selectedRowKeys,
		onChange: (row: React.Key[]) => {
			console.log(row)
			setSelectedRowKeys(row)
		}
	}
	const mainColumns = useMemo(() => {
		if (formRef?.current) {
		}
	}, [formRef, schedulingModal.open])
	return (
		<>
			<TableRender
				ref={tableForm}
				query={{ properties: formInputList(2) }}
				columns={getColumns({
					goAction,
					goApprove,
					approveProgress,
					permission,
					activePane: '4',
					maintenanceFn
				})}
				onRequest={onRequest}
			/>
			<Drawer
				width={1200}
				title={`维护排产信息-${maintenanceModal?.record?.code}`}
				open={maintenanceModal.open}
				onOk={() => setMaintenanceModal({ open: false })}
				onClose={() => setMaintenanceModal({ open: false })}
			>
				{selectedRowKeys?.length > 0 && (
					<Button
						style={{ marginBottom: '16px' }}
						type="primary"
						onClick={() => {
							setSchedulingModal({ open: true, ids: selectedRowKeys })
						}}
					>
						批量维护排产信息
					</Button>
				)}
				<Table
					rowKey={'id'}
					loading={maintenanceModal.loading}
					columns={maintenanceColumns({ handleMaintenance })}
					rowSelection={rowSelection}
					dataSource={tableData}
					pagination={{
						pageSize: maintenanceModal.size,
						current: maintenanceModal.page,
						showSizeChanger: true,
						total: maintenanceModal.total
					}}
					onChange={pagination => {
						setMaintenanceModal({
							page: pagination.current!,
							size: pagination.pageSize!
						})
					}}
					scroll={{ x: 1800 }}
				></Table>
				<Modal
					title="维护排产信息"
					open={schedulingModal.open}
					width={500}
					onCancel={() => setSchedulingModal({ open: false })}
					onOk={() => submit()}
				>
					<FormRender ref={formRef} schema={getSchema(formRef)}></FormRender>
				</Modal>
			</Drawer>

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
