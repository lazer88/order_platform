import useNavigate from '@/hooks/use-navigate'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { Button, message, Modal, Space, Table } from '@shared/deps/antd'
import { getDictInfo } from '@/utils/common'
import { useResetState, useSetState } from '@shared/deps/ahooks'

import HeadForm from '@/components/header-form'
import dayjs from '@shared/deps/dayjs'
import lodash from '@shared/deps/lodash'
import { DataType, OptionType, formInputList, getColumns, schema, hisColumns } from './const'
import AuthWrapper from '@/components/auth-wrapper'
import { PlusOutlined } from '@/assets/images/icons'
import Drawer from '@/components/drawer'
import FormRender, { FormInstance } from '@/components/form-render'

import TitleBar from '@/components/title-bar'
import MonthPlan from './components/month-plan'
import TextInput from './components/text-input'
import ChooseRadio from './components/choose-radio'
import TipDate from './components/tip-date'
import RangeNumber from './components/range-number'
import InputNumber from './components/input-number'
import DateRangeDisable from './components/data-disable'
import {
	getHistoryList,
	getMonthlyPage,
	getCurrentOrgProductLine,
	getSnapshotDetail,
	getSubordinateOutletsList,
	MonthlyCreate,
	monthlyDetail,
	monthlyDetailEdit,
	updateMonthly
} from '@/api/system/monthly-plan'
import store from '@/store'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { useBoolean } from '@/hooks'

const dict = await getDictInfo(
	'commodity_month_plan_config_adjustment_type,commodity_product_line_value,commodity_month_plan_config_submittable_month,commodity_month_plan_config_pickup_ratio_operator',
	false,
	void 0,
	false
)

export default function Index() {
	const { user } = store.getState().counter
	const navigate = useNavigate()
	const [params, setParams, resetParams] = useResetState<any>({
		page: 1,
		size: 10
	})
	const [loading, setLoading] = useState(false)

	const [tableData, setTableData] = useState({
		data: [],
		total: 0
	})
	const formRef = useRef<FormInstance>(null)
	const [productLineOptions, setProductLineOptions] = useState<any[]>([])
	const [areaOptions, setAreaOptions] = useState<OptionType[]>([])

	const [drawerObj, setDrawerObj] = useSetState<{
		type: number
		open: boolean
		title: string
		editId?: number | null
		loading: boolean
	}>({
		type: 1, // 1-新增 2-修改 3-详情 4-历史版本
		open: false,
		title: '',
		editId: undefined,
		loading: false
	})
	const [hisData, setHisData] = useSetState({
		data: [],
		loading: false
	})
	const [showModal, onShowModal] = useBoolean()
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})
	useEffect(() => {
		if (user.currentOrgId) {
			if (user.currentOrgId != user.rootOrgId) {
				getCurrentOrgProductLine({ orgId: user.currentOrgId }).then((res: any) => {
					const { data } = res
					const { productLineValueList } = data
					const arr = productLineValueList || []
					setProductLineOptions(
						dict.commodity_product_line_value?.filter((item: any) => arr.includes(+item.value))
					)
				})
			}
			if (user.currentOrgId == user.rootOrgId) {
				setProductLineOptions(dict.commodity_product_line_value)
			}
		}
	}, [user])

	useEffect(() => {
		getSubordinateOutletsList({
			outletsId: user.currentOrgId,
			rootOrgId: user.rootOrgId
		})
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					let areaOptions = data?.map((i: any) => {
						return {
							value: i.id,
							label: i.name
						}
					})
					setAreaOptions(areaOptions)
				}
			})
			.finally(() => {})
	}, [])
	useEffect(() => {
		init()
	}, [params])
	const init = () => {
		setLoading(true)
		const newParams = lodash.cloneDeep(params)
		if (newParams.createdTime) {
			newParams.updatedTimeFrom = dayjs(newParams.createdTime[0]).format('YYYY-MM-DD') + ' 00:00:00'
			newParams.updatedTimeTo = dayjs(newParams.createdTime[1]).format('YYYY-MM-DD') + ' 23:59:59'
			delete newParams.createdTime
		}
		getMonthlyPage(newParams)
			.then((res: any) => {
				const { code, data } = res
				const { records, total } = data
				if (code === '00000') {
					setTableData({
						data: records,
						total
					})
					setLoading(false)
				}
			})
			.finally(() => {
				setLoading(false)
			})
	}
	const goCreate = () => {
		setDrawerObj(res => ({
			...res,
			type: 1,
			open: true,
			editId: null,
			title: '新建月计划配置'
		}))
		let formData = {
			time: null,
			timeoutSubmitTime: null,
			isAllowOverEditionSubmit: 0,
			isAllowTimeoutSubmit: 0,
			isSupportAdjustment: 0,
			isAllowAdvancePickup: 0
		}
		formRef.current?.setValues(formData)
	}

	const goDetail = (id: number, type: string) => {
		setDrawerObj(res => ({
			...res,
			type: 3,
			open: true,
			editId: id,
			title: '查看月计划配置'
		}))
		getDrawerData(id, type)
	}
	const goEdit = (id: number, type: string) => {
		setDrawerObj(res => ({
			...res,
			type: 2,
			open: true,
			editId: id,
			title: '编辑月计划配置'
		}))
		getDrawerData(id, type)
	}

	const getDrawerData = async (id: number, type: string) => {
		const requestMap = {
			history: getSnapshotDetail,
			look: monthlyDetail,
			edit: monthlyDetailEdit,
		}
		const requestFn = requestMap[type as keyof typeof requestMap] ?? monthlyDetail

		try {
			const res = await requestFn(id)
			const { code, data } = res
			if (code === '00000') {
				const formData = {
					// 1
					productLineValue: data.productLineValue + '',
					channelOutletsIdList: data.scopeVOList?.map((item: any) => item.channelOutletsId),
					startTime: data.startTime ? dayjs(data.startTime).format('YYYY-MM-DD') : null,
					endTime: data.endTime ? dayjs(data.endTime).format('YYYY-MM-DD') : null,
					submittableMonth: data.submittableMonth + '',
					// 2
					maxSubmittableEdition: data.maxSubmittableEdition,
					isAllowOverEditionSubmit: data.isAllowOverEditionSubmit,
					overEditionSubmitNum: data.overEditionSubmitNum,
					// 3
					isAllowTimeoutSubmit: data.isAllowTimeoutSubmit,
					timeoutSubmitStartTime: data.timeoutSubmitStartTime
						? dayjs(data.timeoutSubmitStartTime).format('YYYY-MM-DD')
						: null,
					timeoutSubmitEndTime: data.timeoutSubmitEndTime
						? dayjs(data.timeoutSubmitEndTime).format('YYYY-MM-DD')
						: null,
					isSupportAdjustment: data.isSupportAdjustment,
					adjustmentTypeList: data.adjustmentTypeList.map(String),
					adjustmentStartTime: data.adjustmentStartTime
						? dayjs(data.adjustmentStartTime).format('YYYY-MM-DD')
						: null,
					adjustmentEndTime: data.adjustmentEndTime
						? dayjs(data.adjustmentEndTime).format('YYYY-MM-DD')
						: null,
					// 4
					isAllowAdvancePickup: data.isAllowAdvancePickup,
					accountingDate: data.accountingDate ? dayjs(data.accountingDate).format('YYYY-MM-DD') : null,
					pickupRatioOperator: data.pickupRatioOperator ? data.pickupRatioOperator + '' : null,
					pickupRatio: data.pickupRatio,
				}
				formRef.current?.setValues(formData)
			}
		} catch (error) {
		}
	}
	const goHistory = (id: number) => {
		setDrawerObj(res => ({
			...res,
			type: 4,
			open: true,
			editId: id,
			title: '历史版本'
		}))
		getHistoryData(id)
	}
	const getHistoryData = (id: number) => {
		setHisData({ loading: true })
		getHistoryList(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setHisData({
						data: data,
						loading: false
					})
				}
			})
			.finally(() => {
				setHisData({ loading: false })
			})
	}
	const titleBar = (props: any) => <TitleBar {...props} />
	const submit = () => {
		formRef?.current?.validateFields().then(res => {
			let datas = formRef.current?.getValues()
			const newDatas = lodash.cloneDeep(datas)
			if (newDatas.isAllowTimeoutSubmit == 0) {
				delete newDatas.timeoutSubmitStartTime
				delete newDatas.timeoutSubmitEndTime
			}
			setDrawerObj({ loading: true })
			if (drawerObj.editId) {
				updateMonthly({ id: drawerObj.editId, ...newDatas })
					.then((res: any) => {
						manageData(res, 'update')
					})
					.catch((err: any) => {
						const { msg, popupType } = err
						if (popupType == 2) {
							Modal.error({
								title: '失败',
								content: msg
							})
						}
						setDrawerObj({ loading: false })
					})
			} else {
				MonthlyCreate(newDatas)
					.then((res: any) => {
						manageData(res, 'create')
					})
					.catch((err: any) => {
						const { msg, popupType } = err
						if (popupType == 2) {
							Modal.error({
								title: '失败',
								content: msg
							})
						}
						setDrawerObj({ loading: false })
					})
			}
		})
	}
	const fileColumns = [
		{
			title: '序号',
			dataIndex: 'channelOutletsId',
			width: 80,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '客户名称',
			dataIndex: 'channelOutletsName'
		}
	]
	const manageData = (res: any, type: string) => {
		const { data } = res
		if (data?.result) {
			setDrawerObj({ loading: false })
			init()
			close()
		} else {
			const obj: { [key: string]: string } = {
				update: '编辑',
				create: '新增'
			}
			onShowModal.on()
			setModalData({
				title: '操作失败',
				onCancel: () => onShowModal.off(),
				description: `${obj[type]}配置`,
				content: <>{data?.failMsg}</>,
				warningMsg: '操作失败，请检查！',
				errList: (
					<Table
						columns={fileColumns}
						dataSource={data?.applicationScopeFailList}
						rowKey={record => record.channelOutletsId}
						pagination={false}
					></Table>
				),
				footer: [
					{
						key: 'submit',
						type: 'primary',
						onClick: () => onShowModal.off(),
						btnText: '确定'
					}
				]
			})
			setDrawerObj({ loading: false })
		}
	}

	const close = () => {
		formRef.current?.resetFields()
		setDrawerObj(res => ({
			...res,
			open: false,
			loading: false
		}))
	}
	const pageChangeHandler = (page: number, pageSize: number) => {
		setParams((res: any) => ({
			...res,
			page
		}))
	}
	const sizeChangeHandle = (current: number, size: number) => {
		setParams((res: any) => ({
			...res,
			page: current,
			size
		}))
	}
	return (
		<div>
			<HeadForm
				schema={formInputList(dict)}
				submit={(e: any) => {
					setParams((res: any) => ({ ...res, ...e, page: 1, size: 10 }))
				}}
				reset={() => resetParams()}
			></HeadForm>
			<Space direction="vertical" size="middle" style={{ display: 'flex' }}>
				<AuthWrapper permissionId="/system/monthly-plan/create">
					<Button type="primary" htmlType="submit" onClick={goCreate}>
						<PlusOutlined />
						新增
					</Button>
				</AuthWrapper>
				<Table
					columns={getColumns({ goDetail, goEdit, goHistory }, dict, productLineOptions)}
					rowKey={record => record.id}
					dataSource={tableData.data}
					loading={loading}
					pagination={{
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: params.size,
						current: params.page,
						total: tableData.total,
						showTotal: () => `共 ${tableData.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onShowSizeChange: sizeChangeHandle,
						onChange: pageChangeHandler
					}}
				/>
			</Space>
			<Drawer
				width={drawerObj.type < 4 ? 680 : 600}
				title={drawerObj.title}
				open={drawerObj.open}
				closable={true}
				okButtonProps={{
					value: drawerObj.type == 2 ? '修改' : '确定',
					show: drawerObj.type == 3 || drawerObj.type == 4 ? false : true,
					loading: drawerObj.loading
				}}
				closeButtonProps={{
					value: drawerObj.type == 3 || drawerObj.type == 4 ? '关闭' : '取消',
					ghost: drawerObj.type == 3 || drawerObj.type == 4 ? false : true
				}}
				onOk={() => submit()}
				onClose={() => close()}
			>
				{drawerObj.type < 4 ? (
					<FormRender
						ref={formRef}
						colon={false}
						disabled={drawerObj.type == 3}
						schema={schema(dict, drawerObj?.type, productLineOptions, areaOptions)}
						widgets={{
							titleBar,
							MonthPlan,
							TextInput,
							ChooseRadio,
							TipDate,
							RangeNumber,
							InputNumber,
							DateRangeDisable
						}}
					/>
				) : (
					<Table
						columns={hisColumns({ goDetail })}
						rowKey={record => record.id}
						dataSource={hisData.data}
						loading={hisData.loading}
						pagination={false}
					/>
				)}
			</Drawer>
			{showModal && <CompConfirmModal visible={showModal} {...modalData} />}
		</div>
	)
}
