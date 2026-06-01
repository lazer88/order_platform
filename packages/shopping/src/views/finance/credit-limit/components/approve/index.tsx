import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import FormRender, { FormInstance } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
import { FC, useEffect, useRef, useState } from '@shared/deps/react'
import { Button, Popover, Space, Table, message } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'

import { getTodoTask, completeTask, getTaskListPage } from '@/api/finance/price-apply'
import modules from './const.module.scss'
import themeConfigToken from '@/const/theme-config-token'
import FileShow from '@/components/file-show'

interface DataType {
	id: number
	provinceName: string
	cityName: string
	areaName: string
	actionType: string
	detailedAddress: string
}

interface IProps {
	navigateTo: string
}

const Approve: FC<IProps> = ({ navigateTo }) => {
	const form = useRef<FormInstance>(null)
	const [todoTask, setTodoTask] = useState<{ [key: string]: string | number }>({})
	const [detailsState, setDetailsState] = useState([])
	const { state }: { state: any } = useLocation()
	const navigate = useNavigate()

	const onSearch = () => {
		form.current?.validateFields().then(search => {
			completeTask({
				actionName: '审批',
				actionType: search.actionType,
				content: search.content,
				processInstanceId: todoTask.processInstanceId,
				taskId: todoTask.taskId
			}).then(() => {
				navigate(navigateTo)
				message.success('提交成功')
			})
		})
	}

	const listFailRecords: ColumnsType<DataType> = [
		{
			title: '序号',
			width: 60,
			align: 'center',
			dataIndex: 'id',
			render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
		},
		{
			title: '节点名称',
			width: 200,
			dataIndex: 'taskName'
		},
		{
			title: '审批人',
			width: 150,
			dataIndex: 'assigneeName'
		},
		{
			title: '动作名称',
			width: 150,
			dataIndex: 'actionName',
			render: (value, { actionType }) => {
				const statusColor: Record<string, string> = {
					1: themeConfigToken.colorPrimary,
					2: themeConfigToken.colorError,
					3: themeConfigToken.colorError
				}
				return <span style={{ fontWeight: '600', color: statusColor[actionType] }}>{value}</span>
			}
		},
		{
			title: '审批意见',
			dataIndex: 'content',
			ellipsis: {
				showTitle: true
			},
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			title: '处理时间',
			width: 180,
			dataIndex: 'createdTime',
			render: val => dayjs(val).format('YYYY-MM-DD HH:mm:ss')
		},
		{
			width: 300,
			title: '附件',
			dataIndex: 'fileList',
			render: value => {
				return (
					<FileShow
						file={value.map((obj: { fileName: string; fileUrl: string }) => {
							return {
								name: obj.fileName,
								size: 99,
								src: obj.fileUrl
							}
						})}
					/>
				)
			}
		}
	]
	const formdata = {
		type: 'object',
		column: 1,
		labelWidth: 100,
		displayType: 'row',
		colon: false,
		properties: {
			actionType: {
				type: 'number',
				hidden: !todoTask.processInstanceId,
				widget: 'radio',
				title: '审批结果',
				default: 1,
				rules: [{ required: true, message: '' }],
				props: {
					options: [
						{ label: '同意', value: 1 },
						{ label: '驳回', value: 2 }
					]
				}
			},
			content: {
				type: 'string',
				title: '审批意见',
				placeholder: '请输入审批意见(500字符内)',
				hidden: !todoTask.processInstanceId,
				widget: 'textArea',
				dependencies: ['actionType'],
				required: '{{formData.actionType == 2}}',
				rules: [{ message: '请输入审批意见' }],
				props: {
					maxLength: 500
				}
			},
			approveDate: {
				type: 'string',
				widget: 'approveDate'
			}
		}
	}
	const approveDate = () => {
		return (
			<div style={{ width: '100%' }}>
				<TitleBar
					style={{ marginTop: '64px', width: '100%' }}
					label={<span style={{ fontWeight: 'bold' }}>审批记录</span>}
				></TitleBar>
				<Table
					columns={listFailRecords}
					dataSource={detailsState}
					rowKey={record => record.id}
					pagination={false}
				></Table>
			</div>
		)
	}
	useEffect(() => {
		if (state?.processInstanceId) {
			getTodoTask({ processInstanceId: state?.processInstanceId }).then((res: any) => {
				const param: { [key: string]: string | number } = {
					processInstanceId: res.data[0]?.processInstanceId,
					taskId: res.data[0]?.taskId,
					taskName: res.data[0]?.taskName
				}
				setTodoTask(param)
			})
			getTaskListPage({ processInstanceId: state?.processInstanceId }).then(({ data }) => {
				setDetailsState(
					data?.map((obj: { id: number }, index: number) => {
						obj.id = index + 1
						return obj
					})
				)
			})
		}
	}, [])

	return (
		<>
			{todoTask.processInstanceId ? (
				<TitleBar
					style={{ marginTop: '64px' }}
					label={<span style={{ fontWeight: 'bold' }}>{todoTask.taskName ?? ''}</span>}
				></TitleBar>
			) : null}
			<FormRender ref={form} schema={formdata} widgets={{ approveDate }}></FormRender>
			<div className={modules['bottom-bth']}>
				<Space>
					<Button
						style={{ marginRight: '16px' }}
						ghost
						type="primary"
						loading={false}
						onClick={() => {
							navigate(navigateTo)
						}}
					>
						{todoTask.processInstanceId ? '取消' : '关闭'}
					</Button>
					{todoTask.taskId ? (
						<Button type="primary" loading={false} htmlType="submit" onClick={onSearch}>
							提交
						</Button>
					) : null}
				</Space>
			</div>
		</>
	)
}

export default Approve
