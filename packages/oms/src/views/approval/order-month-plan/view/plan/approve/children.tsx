import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useRef, useState, useContext } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Table, Row, Col, Space, Button, message } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import modules from './index.module.scss'
import { getDictInfo, showStringByLength } from '@/utils/common'
import { useSetState } from '@shared/deps/ahooks'

import dayjs from '@shared/deps/dayjs'
import { monthPlanApprovalDetail } from '@/api/order-management/monthly'
import TitleBar from '@/components/title-bar'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import ScrollBar from 'react-custom-scrollbars'
import { completeTask, getTodoTask } from '@/api/order-mangement/delivery'
import { AContext } from '@/components/approval'
import { PContextProps } from '../../adjust/approve/interface'
import { setUserTaskComplete } from '@/api/approval'
import { STRUCTURE } from '@/utils/dict.handler'

const dict = await getDictInfo(
	'order_month_plan_submit_type,order_month_plan_approval_status,order_type,order_product_line',
	false,
	STRUCTURE.OBJECT_MAP
)

export default function index(props: Partial<PContextProps>) {
	const { onUpdateConfig } = props
	const navigate = useNavigate()
	const { state } = useLocation()
	const [headData, setHeadData] = useSetState<any>({})
	const { taskKey, toggle, onAsyncInit, onParamsHandler, onCancel, onSetApprovalState } = useContext(AContext)
	const formRef = useRef<FormInstance>(null)
	const [submitLoading, setSubmitLoading] = useState(false)
	const [submitBtn, setSubmitBtn] = useState(false)
	const [todoTask, setTodoTask] = useState<{ [key: string]: string }>({
		taskName: ''
	})
	// useEffect(() => {
	// 	if (state) {
	// 		console.log(state,'state')
	// 		getHeadData(state?.id)
	// 		getTodoTask({ processInstanceId: state?.processInstanceId }).then((res: any) => {
	// 			if (res.data.length > 0) {
	// 				const param: { [key: string]: string } = {
	// 					processInstanceId: res.data[0]?.processInstanceId,
	// 					taskId: res.data[0]?.taskId,
	// 					taskName: res.data[0]?.taskName
	// 				}
	// 				setTodoTask(param)
	// 				setSubmitBtn(true)
	// 			}
	// 		})
	// 	}
	// }, [])
	useEffect(() => {
		if (state.businessKey) {
			toggle?.()
			onAsyncInit?.()
				.then(() => {
					getHeadData(state?.businessKey)
				})
				.finally(toggle)
		}
	}, [])

	useEffect(() => {
		const params = taskKey
			? {
					okButtonProps: {
						onClick: onSubmit
					},
					cancelButtonProps: {
						value: undefined
					}
			  }
			: {
					okButtonProps: {
						show: false
					},
					cancelButtonProps: {
						value: '关闭'
					}
			  }
		onUpdateConfig?.(params)
	}, [taskKey, headData?.businessUpdatedTime])
	const onSubmit = () => {
		onParamsHandler?.().then(async params => {
			const obj = {
				...params,
				businessDataJson: JSON.stringify({
					businessUpdatedTime: headData.businessUpdatedTime
				})
			}
			onSetApprovalState?.({ submit: true })
			setUserTaskComplete(obj)
				.then(() => {
					message.success('审批成功')
					onCancel?.()
				})
				.catch(() => {
					onSetApprovalState?.({ submit: false })
				})
		})
	}

	const getHeadData = (id: number) => {
		monthPlanApprovalDetail(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setHeadData(data)
				}
			})
			.finally(() => {})
	}

	const baseConf = [
		{
			value: 'createdByName',
			title: '创建人',
			render: (value: string) => {
				return <span style={{ color: '#333333' }}>{value}</span>
			}
		},
		{
			value: 'customerName',
			title: '客户名称',
			render: (value: string) => {
				return <span style={{ color: '#333333' }}>{showStringByLength(value, 8)}</span>
			}
		},
		{
			value: 'planMonthStr',
			title: '计划月份',
			render: (value: string) => {
				return <span>{value ? dayjs(value).format('YYYY-MM') : ''}</span>
			}
		},
		{
			value: 'planEditionStr',
			title: '月计划版次',
			render: (value: string) => {
				return <span>{value}</span>
			}
		},
		{
			value: 'planSubmitType',
			title: '提交类型',
			type: 'orderType',
			render: (value: string) => {
				return (
					<span style={{ color: '#333333' }}>
						{dict?.order_month_plan_submit_type[headData?.planSubmitType]}
					</span>
				)
			}
		},
		{
			value: 'createdTime',
			title: '创建时间',
			render: (value: string) => {
				return <span>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'}</span>
			}
		},
		{
			value: 'businessUpdatedTime',
			title: '更新时间',
			render: (value: string) => {
				return <span>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'}</span>
			}
		}
	]
	const columns: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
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
			title: '计划数量',
			dataIndex: 'plannedQty',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		},
		{
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		}
	]

	const submit = () => {
		formRef.current?.validateFields().then((res: any) => {
			setSubmitLoading(true)
			completeTask({
				actionName: '审批',
				actionType: res.actionType,
				content: res.content,
				processInstanceId: todoTask.processInstanceId,
				taskId: todoTask.taskId
			})
				.then(() => {
					setSubmitLoading(false)
					message.success('提交成功')
					navigate('/order-management/monthly')
				})
				.finally(() => {
					setSubmitLoading(false)
				})
		})
	}
	const cancel = () => {
		navigate('/order-management/monthly')
	}

	return (
		<>
			{/* <ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 196px)' }}> */}
			<div className={modules.header} style={{ width: '100%' }}>
				<div className={modules['header-top']}>
					<div className={modules.name}>
						<>
							<div className={modules.title}>
								<div className={modules.txt}>
									计划单号: {headData?.code} ({dict?.order_product_line[headData?.productLine]})
								</div>
							</div>
						</>
					</div>
				</div>
				<div className={modules['header-cont']}>
					{baseConf.map(({ value, title, render }, index) => {
						const isWideItem = title === '客户名称' || title === '创建时间' || title === '更新时间'
						return (
							<div
								key={index}
								className={`${modules.item} ${modules.line} ${isWideItem ? modules.wideItem : ''}`}
							>
								<div className={modules.title}>{title}</div>
								<div className={modules.cont}>
									{headData && (render ? render(headData[value]) : headData[value])}
								</div>
							</div>
						)
					})}
				</div>
				<div style={{ marginBottom: 16 }}>
					<TitleBar label="商品明细" />
					<Table
						columns={columns}
						rowKey={record => record.commodityId}
						dataSource={headData.commodityList}
						pagination={false}
					/>
				</div>
				{/* {submitBtn && (
						<div>
							<TitleBar label={todoTask.taskName} />
							<FormRender ref={formRef} schema={approveSchema} />
						</div>
					)}
					<ApproveTable processKey={headData?.processKey} businessId={state?.id}></ApproveTable> */}
			</div>
			{/* </ScrollBar> */}
			{/* <div className={modules['submit-bottom']}>
				<div>
					{submitBtn ? (
						<Space>
							<Button ghost type="primary" onClick={() => cancel()}>
								取消
							</Button>
							<Button type="primary" loading={submitLoading} onClick={() => submit()}>
								提交
							</Button>
						</Space>
					) : (
						<Button ghost type="primary" onClick={() => cancel()}>
							关闭
						</Button>
					)}
				</div>
			</div> */}
		</>
	)
}
