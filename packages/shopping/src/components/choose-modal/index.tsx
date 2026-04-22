import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { Modal, Table, Input, Form, Row, Button, Col, Radio, Divider, message, Space } from '@shared/deps/antd'
import type { ColumnsType, TableProps } from '@shared/deps/antd'
import HeaderForm from '@/components/header-form'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import modules from './choose.module.scss'
import { useResetState, useSafeState } from '@shared/deps/ahooks'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { ButtonProps } from '@shared/deps/antd'

export interface IChooseModalProps {
	visible: boolean
	showReset?: boolean
	title: string
	width?: number
	tip?: string
	type: 'checkbox' | 'radio'
	disabledIds?: React.Key[]
	columns: any
	schemaList?: Schema
	searchObj?: Object
	onSubmit: Function
	onClose: Function
	getList: Function
	bottomTip?: JSX.Element
	keyName?: string
	noPagination?: boolean
	warnMsg?: string
	batchMsg?: JSX.Element
	specialDisableIds?: string
	tableTitle?: () => JSX.Element
	okButtonProps?: ButtonProps
	cancelButtonProps?: ButtonProps
	isLocalSearch?: boolean
	showNoData?: boolean
	widgets?: object
}

interface item {
	type?: string
	name?: string
	span: number
	label?: string
	placeholder?: string
	options?: any
	rules?: any
	maxLength?: number
	getValueFromEvent?: any
}

const ChooseModal = (props: IChooseModalProps) => {
	const hasDivider = props?.schemaList ? false : true
	const { useForm } = Form
	const [form] = useForm()
	const [loading, setLoading] = useState(false)
	const [params, setParams, resetState] = useResetState({
		page: 1,
		size: 10,
		nameAllLike: ''
	})
	const [selectedRows, setSelectedRows] = useState<any>([])
	const [tableData, setTableData] = useSafeState({
		data: [],
		total: 0
	})

	useEffect(() => {
		if (props.visible) {
            resetState()
            init()
			setSelectedRows([])
		}
	}, [props.visible])

	useEffect(() => {
		props.visible && init()
	}, [params])

	const init = () => {
		if (props.showNoData) {
			return
		}
		const obj = {
			...params,
			...props.searchObj
		}
		setLoading(true)
		props
			.getList(obj)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000' && data) {
					if (props?.isLocalSearch && params?.nameAllLike) {
						let arr = (data.records || data) ?? []
						arr = arr.filter((v: { name: string | string[] }) => v?.name?.includes(params?.nameAllLike))
						setTableData({
							data: arr,
							total: arr?.length
						})
					} else {
						setTableData({
							data: data.records || data,
							total: data.total || data?.length
						})
					}
				}
			})
			.finally(() => {
				setLoading(false)
			})
	}

	const handleCancel = (e?: React.MouseEvent) => {
		if (e && e.preventDefault) {
			e.preventDefault()
		}
		props.onClose()
	}
		const handleOk = (e?: React.MouseEvent) => {
            // 阻止触发表单提交（footer 按钮默认 type="submit"）
            e?.stopPropagation();
		if (e && e.preventDefault) {
			e.preventDefault()
		}
		if (selectedRows.length > 0) {
			const arg = props?.type == 'checkbox' ? selectedRows : selectedRows[0]
            const result = props.onSubmit(arg)
            props.onClose()
			// if (result && typeof result.then === 'function') {
			// 	setLoading(true)
			// 	result
			// 		.then(() => {
			// 			props.onClose()
			// 		})
			// 		.catch(() => {
			// 			// Promise reject 不关闭弹窗
			// 		})
			// 		.finally(() => {
			// 			setLoading(false)
			// 		})
			// } else {
			// 	props.onClose()
			// }
		} else {
			message.warning(props.tip ? props.tip : `请${props.title}`)
        }
            return false;
	}
	const rowSelection = {
		onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
			setSelectedRows(selectedRows)
		},
		getCheckboxProps: (record: any) => {
			// console.log(record.commodityCustomType)

			return {
				disabled: props.disabledIds && props.disabledIds.includes(record[props?.keyName || 'id'].toString())
			}
		}
	}
	const pageChangeHandler = (page: number, pageSize: number) => {
		setParams((prev: any) => ({ ...prev, page: page, size: pageSize }))
	}
	const sizeChangeHandle = (page: number, pageSize: number) => {
		setParams((prev: any) => ({ ...prev, page: page, size: pageSize }))
	}

	return (
		<>
			<Modal
				className={modules['choose-table']}
				title={props.title}
				width={props.width || 1200}
				open={props.visible}
				onOk={handleOk}
				onCancel={handleCancel}
				destroyOnHidden={true}
				footer={[
					props.type == 'checkbox' ? (
						<div key={0}>
							已选择 <span className={modules['footer-select-text']}>{selectedRows.length} </span>项
						</div>
					) : (
						<div key={0}></div>
					),
					<Space key={1}>
						<Button htmlType="button" onClick={handleCancel} {...(props.cancelButtonProps ?? {})}>
							取消
						</Button>
						<Button
							type="primary"
							htmlType="button"
							disabled={selectedRows.length == 0}
							onClick={handleOk}
							{...(props.okButtonProps ?? {})}
						>
							{!props.okButtonProps?.value ? '确定' : props.okButtonProps?.value}
						</Button>
					</Space>
				]}
			>
				<>
					{props.warnMsg ? (
						<>
							<div className={modules['warn-msg-wrapper']}>
								<div>
									<ExclamationCircleOutlined />
								</div>
								<div>{props.warnMsg}</div>
							</div>
						</>
					) : (
						<></>
					)}
					{props.batchMsg ? <>{props.batchMsg}</> : <></>}
					{props.schemaList ? (
						<HeaderForm
							colon={false}
							schema={props.schemaList}
							submit={(e: any) => {
								console.log(e)
								setParams(prev => ({
									...prev,
									...e,
									page: 1,
									size: 10
								}))
							}}
							showReset={props.showReset}
							reset={() => resetState()}
							hasDivider={hasDivider}
							widgets={props.widgets}
						></HeaderForm>
					) : (
						<></>
					)}

					{!hasDivider && (
						<div className={modules['divider']}>
							<Divider />
						</div>
					)}
					<Table
						rowSelection={{
							type: props.type,
							...rowSelection
						}}
						title={props.tableTitle}
						columns={props.columns}
						dataSource={tableData.data}
						rowKey={record => record[props?.keyName || 'id'] || JSON.stringify(record)}
                        loading={loading}
                        scroll={{
                            y: 430
                        }}
						pagination={
							props.noPagination
								? false
								: {
									showQuickJumper: true,
									showSizeChanger: true,
									pageSize: params.size,
									current: params.page,
									total: tableData.total,
									showTotal: () => `共 ${tableData.total} 条记录`,
									pageSizeOptions: [10, 20, 30, 50, 100],
									onShowSizeChange: sizeChangeHandle,
									onChange: pageChangeHandler
								}
						}
					></Table>
				</>
				{props.bottomTip ? props.bottomTip : ''}
			</Modal>
		</>
	)
}

export default ChooseModal
