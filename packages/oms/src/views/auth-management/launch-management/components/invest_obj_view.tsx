import { Button, Checkbox, Form, Modal, PaginationProps, Radio, RadioChangeEvent, Space, Table, message } from '@shared/deps/antd'
import { FormInstance, WidgetProps } from '@shared/deps/form-render'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { customColumns, customTabColumns, customSchema, TabColumns } from '../config'
import FormRender from '@/components/form-render'
import { useSetState } from '@shared/deps/ahooks'
import { FilterByName, getDictInfo } from '@/utils'
import { CheckboxChangeEvent } from 'antd/lib/checkbox'
import modules from './commont.module.scss'
import ReactBus from '@/utils/react-bus'
import ScrollBar from 'react-custom-scrollbars'
import themeConfigToken from '@/const/theme-config-token'
import { CounterState } from '@/store/features/counter'
import { useSelector } from 'react-redux'
import { directSubordinatePageList } from '@/api/auth-management'
import { useLocation } from 'react-router-dom'

interface IPageOption {
	search: {
		customName?: string
	}
	size: number
	page: number
	total: number
	loading: boolean
}

export default function index(props: WidgetProps) {
	const [outSideTabData, setOutSideTabData] = useState<customColumns[]>([])
	const { state }: any = useLocation()
	console.log(props)

	const [selectionType, setSelectionType] = useState<'checkbox' | 'radio'>('checkbox')
	const onChange = (e: RadioChangeEvent) => {
		props.addons.setValueByPath(props.addons.dataPath, {
			...props.value,
			type: e.target.value
		})
		props?.addons.removeErrorField(props.addons.dataPath)
	}
	// console.log(props)
	const getCustomType = (arr: string[]| number[]) => {
		props.addons.setValueByPath(props.addons.dataPath, {
			...props.value,
			typeList: arr
		})
		props?.addons.removeErrorField(props.addons.dataPath)
	}

	/*********************下面是客户选择弹窗内容*********************/
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const [open, setOpen] = useState(false)
	const formRef = useRef<FormInstance>(null)
	const [selectedInRowKeys, setSelectedInRowKeys] = useState<number[]>([])
	const [selectInItems, setSelectInItems] = useState<customColumns[]>([])
	const [selectedOutRowKeys, setSelectedOutRowKeys] = useState<number[]>([])
	const [selectOutItems, setSelectOutItems] = useState<customColumns[]>([])
	const [tableData, setTableData] = useState<customColumns[]>([])

	const [pageOption, setPageOption] = useSetState<IPageOption>({
		search: {
			customName: ''
		},
		size: 10,
		page: 1,
		total: 0,
		loading: false
	})
	const searchBtnPage = () => {
		return (
			<div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button
					type="primary"
					htmlType="submit"
					loading={pageOption.loading}
					style={{ marginLeft: 16 }}
					onClick={onSearch}
				>
					查询
				</Button>
			</div>
		)
	}
	const rowSelection = {
		// selectedRowKeys: open ? selectedInRowKeys : selectedOutRowKeys,
		onSelect: (record: customColumns, selected: Boolean, selectedRows: customColumns[]) => {
			// console.log('单个变化', record, selected, selectedRows)
			let keys = open ? selectedInRowKeys : selectedOutRowKeys
			let Items = open ? selectInItems : selectOutItems
			if (selected) {
				keys.push(record.id)
				Items.push(record)
			} else {
				let key = keys.findIndex(v => v == record.id)
				keys.splice(key, 1)
				Items.splice(key, 1)
			}
			Items = FilterByName(Items, 'id')
			if (open) {
				setSelectInItems(Items)
				setSelectedInRowKeys([...new Set(keys)])
			} else {
				setSelectOutItems(Items)
				setSelectedOutRowKeys([...new Set(keys)])
			}
		},
		onSelectAll: (selected: Boolean, selectedRows: customColumns[], changeRows: customColumns[]) => {
			// console.log('全选变化', selected, selectedRows, changeRows)
			let keys = open ? selectedInRowKeys : selectedOutRowKeys
			let Items = open ? selectInItems : selectOutItems

			if (selected) {
				let ids: number[] = []
				changeRows.map(v => {
					ids.push(v.id)
				})
				Items.push(...changeRows)
				keys.push(...ids)
			} else {
				let ids: number[] = []
				changeRows.map(v => ids.push(v.id))

				ids.map(v => {
					let i = keys.findIndex((val: number) => val === v)
					let i2 = Items.findIndex((val: any) => val.id === v)
					if (i > -1) {
						keys.splice(i, 1)
					}
					if (i2 > -1) {
						Items.splice(i2, 1)
					}
				})
			}

			Items = FilterByName(Items, 'id')
			if (open) {
				setSelectInItems(Items)
				setSelectedInRowKeys([...new Set(keys)])
			} else {
				setSelectOutItems(Items)
				setSelectedOutRowKeys([...new Set(keys)])
			}
		}
	}
	const onReset = () => {
		formRef.current?.resetFields()
		setSelectInItems([])
		setSelectedInRowKeys([])
		setPageOption({
			search: {
				customName: undefined
			},
			loading: false,
			size: 10,
			page: 1
		})
	}
	const onSearch = async () => {
		try {
			const search = (await formRef.current?.validateFields()) as unknown as { customName?: string }
			console.log(search)
			setPageOption({
				search: {
					customName: search.customName
				},
				page: 1
			})
			// setPagination({ current: 1 })
		} catch {}
	}
	// 分页变化监听
	const onPaginationChange: PaginationProps['onChange'] = async (current, size) => {
		setPageOption({
			page: current,
			size
		})
	}
	useEffect(() => {
		if (open) {
			getCustomList()
		}
	}, [pageOption.size, pageOption.page, pageOption.search, open])

	// 给表单回填选择的客户数据
	useEffect(() => {
		if (open) return

		props.addons.setValueByPath(props.addons.dataPath, {
			...props.value,
			userList: outSideTabData
		})
		console.log('清除错误显示', outSideTabData)

		props?.addons.removeErrorField(props.addons.dataPath)
	}, [open, outSideTabData])

	const getCustomList = async () => {
		console.log('获取客户列表', pageOption)
		setPageOption({ loading: true })
		try {
			let res: any = await directSubordinatePageList({
				outletsId: user.outletsId,
				size: pageOption.size,
				page: pageOption.page,
				nameAllLike: pageOption.search.customName
			})
			if (res.code === '00000') {
				setTableData(res.data.records)
				setPageOption({
					total: res.data.total,
					loading: false
				})
			}
			setPageOption({ loading: false })
		} catch (error) {
			setPageOption({ loading: false })
		}
	}
	// 批量删除
	const batchDel = () => {
		setOutSideTabData(outSideTabData.filter(item => !selectedOutRowKeys.includes(item.id)))
		setSelectOutItems([])
		setSelectedOutRowKeys([])
	}

	const onOk = () => {
		console.log('6333', selectInItems)
		if (!selectInItems.length) return message.error('请选择客户')
		setOutSideTabData([...selectInItems, ...outSideTabData])
		setSelectInItems([])
		setSelectedInRowKeys([])
		setOpen(false)
	}
	useEffect(() => {
		if ((state?.type == 2 || state?.type == 3) && props?.value?.userList?.length && !outSideTabData.length) {
			console.log(props?.value)
			let data: { id: number; name: string }[] = props.value?.userList.map(
				(v: { name: string; id: number; objectId: number; objectName: string }) => ({
					id: v.objectId || v.id,
					name: v.objectName || v.name
				})
			)
			setOutSideTabData(data)
			// setSelectOutItems(data)
			// setSelectedOutRowKeys(data.map(v => v.id))
		}
	}, [state, props.value])
	return (
		<div>
			<Radio.Group
				onChange={onChange}
				value={props.value?.type}
				style={{ marginBottom: '20px' }}
				disabled={state?.disabled}
			>
				{props?.objectTypeList?.map((item: { value: string; label: string }) => (
					<Radio value={item.value} style={{ lineHeight: '32px' }} key={item.value}>
						{item.label}
					</Radio>
				))}
			</Radio.Group>
			<div>
				{props.value?.type === '3' ? (
					<Checkbox.Group
						onChange={getCustomType}
						disabled={state?.disabled}
						value={props.value?.typeList.map((v: { objectId: string }) => v?.objectId?.toString() || v)}
					>
						{props?.customTypeList.map((v: { value: number; label: string }) => {
							return (
								<Checkbox key={v.value} value={v.value} style={{ marginRight: '20px' }}>
									{v.label}
								</Checkbox>
							)
						})}
					</Checkbox.Group>
				) : (
					<div>
						<div
							style={{
								display: state?.disabled ? 'none' : 'flex',
								justifyContent: 'space-between',
								alignItems: 'center'
							}}
						>
							<Space size={16} style={{ marginBottom: '16px' }}>
								<Button type="primary" onClick={() => setOpen(true)} disabled={state?.disabled}>
									选择客户
								</Button>
								{selectOutItems.length ? (
									<Button ghost danger onClick={batchDel} disabled={state?.disabled}>
										批量删除
									</Button>
								) : (
									<></>
								)}
							</Space>
							<div
								style={{
									lineHeight: '32px',
									textAlign: 'right',
									fontSize: 13
								}}
							>
								已选择 <span style={{ color: '#5790FF' }}>{selectOutItems.length} </span>项
							</div>
						</div>

						<Form disabled={state?.type == 3}>
							<Table
								style={{ width: '1000px' }}
								rowSelection={
									state?.type != 3
										? {
												type: selectionType,
												selectedRowKeys: selectedOutRowKeys,
												getCheckboxProps: record => ({
													disabled: state?.type == 3
												}),
												...rowSelection
										  }
										: undefined
								}
								rowKey={record => record.id}
								columns={customTabColumns({
									state: state,
									outSideTabData,
									setOutSideTabData,
									selectOutItems,
									setSelectOutItems,
									selectedOutRowKeys,
									setSelectedOutRowKeys
								})}
								dataSource={outSideTabData}
							></Table>
						</Form>
					</div>
				)}
			</div>

			<Modal
				title={'选择客户'}
				open={open}
				width={700}
				bodyStyle={{ maxHeight: 'calc(100vh - 200px)' }}
				onCancel={() => {
					setOpen(false)
					onReset()
				}}
				footer={
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
						<div
							style={{
								lineHeight: '32px',
								textAlign: 'right',
								fontSize: 13
							}}
						>
							已选择 <span style={{ color: themeConfigToken.colorPrimary }}>{selectInItems.length} </span>
							项
						</div>
						<Space>
							<Button
								onClick={() => {
									setOpen(false)
									onReset()
								}}
							>
								取消
							</Button>
							<Button type="primary" onClick={onOk}>
								确定
							</Button>
						</Space>
					</div>
				}
			>
				<div className={modules['choose_custom-modal']}>
					<FormRender ref={formRef} schema={customSchema} widgets={{ searchBtnPage }}></FormRender>

					<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 417px)' }}>
						<Table
							rowSelection={{
								type: selectionType,
								selectedRowKeys: selectedInRowKeys,
								getCheckboxProps: (record: customColumns) => ({
									disabled: outSideTabData.findIndex(v => v.id === record.id) > -1
								}),
								...rowSelection
							}}
							className="custom-table"
							columns={TabColumns}
							rowKey={record => record.id}
							dataSource={tableData}
							loading={pageOption.loading}
							pagination={{
								showQuickJumper: true,
								showSizeChanger: true,
								pageSize: pageOption.size,
								current: pageOption.page,
								total: pageOption.total,
								showTotal: () => `共 ${pageOption.total} 条记录`,
								pageSizeOptions: [10, 20, 30, 50, 100],
								onChange: onPaginationChange
							}}
						></Table>
					</ScrollBar>
				</div>
			</Modal>
		</div>
	)
}
