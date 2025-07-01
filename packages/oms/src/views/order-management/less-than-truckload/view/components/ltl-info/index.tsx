import { Button, Form, FormListFieldData, Space, Table } from 'antd'
import React, { useCallback, useEffect, useMemo } from 'react'
import { Columns, FCP } from './interface'
import { useMemoizedFn, useSetState } from 'ahooks'
import { columns } from './config'
import style from '../../../../redelivery-application/view/components/redelivery-commodity-info-list/style.module.scss'
import Template from '@/components/template'
import { ColumnsType } from 'antd/es/table'
import ColumnRender from './column-render'
import { useLocation } from 'react-router-dom'
import { Locations } from '../../interface'
import { TASK_NAME, VIEW_STATUS } from '../../config'
import { TableRowSelection } from 'antd/es/table/interface'
import TableConfig from '@/components/table-config'

const Index: React.FC<FCP> = props => {
	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState({ logisticsCompany: '' })

	const CREATE_SHOW = useMemo(() => {
		return props.taskName === TASK_NAME.JD && state.logisticsCompany !== 'SF'
	}, [props.taskName, state.logisticsCompany])

	const selectedRowKeys = useMemo(() => {
		const index = props.value?.findIndex(item => item.isSelected)
		return [index]
	}, [props.value])

	const rowSelection = useMemo(() => {
		if (History?.status === VIEW_STATUS.REPLY_LOGISTICS_INFO) {
			return {
				columnWidth: 32,
				type: 'radio',
				disabled: true,
				selectedRowKeys,
				getCheckboxProps() {
					return {
						disabled: true
					}
				}
			} as TableRowSelection<Partial<Columns>>
		}
	}, [selectedRowKeys])

	const ALL_QUOTATION_REQUIRED = useMemo(() => {
		return (
			props.taskName === TASK_NAME.JD &&
			state.logisticsCompany !== 'SF' &&
			props.value.every(item => item.logisticsCompany !== '2')
		)
	}, [props.taskName, state.logisticsCompany, props.value])

	const removeDisabled = useMemo(() => {
		return props.value?.length <= 1
	}, [props.value?.length])

	const columnsMerge = useCallback(
		(remove: (index: number) => void) => {
			const { status } = History ?? {}
			const { id, taskName } = props
			const { logisticsCompany } = state
			return columns({ status, taskName, ALL_QUOTATION_REQUIRED, removeDisabled, remove }).map(item => {
				const { editable, dataIndex, ...restProps } = item
				if (editable) {
					return {
						...restProps,
						editable,
						onCell: (record: Partial<Columns>, index: number) => {
							const { isSelected, paymentMethod } = record
							return {
								id,
								editable,
								dataIndex,
								index,
								logisticsCompany,
								isSelected,
								paymentMethod
							}
						}
					}
				}
				return item
			}) as ColumnsType<FormListFieldData>
		},
		[ALL_QUOTATION_REQUIRED, removeDisabled]
	)

	const dataSource = useCallback(
		(fields: FormListFieldData[]) => {
			return props.value?.map((item, index) => {
				const { name, key } = fields?.[index]
				return { ...item, name, key }
			})
		},
		[props.value]
	)

	const init = useMemoizedFn(() => {
		if (!props.value?.length) {
			const logisticsCompany = props.addons.getSchemaByPath('logisticsCompany')
			const value = [logisticsCompany === 'SF' ? { logisticsCompany: 2, type: 4 } : {}]
			props.onChange?.(value)
			setState({ logisticsCompany })
		}
	})

	useEffect(init, [props.value])

	return (
		<Form.List name={props.id}>
			{(fields, { add, remove }) => {
				return (
					<Space direction="vertical" style={{ width: '100%' }}>
						<TableConfig
							className={style.table}
							rowSelection={rowSelection}
							components={{
								body: {
									cell: ColumnRender
								}
							}}
							columns={columnsMerge(remove) as any}
							dataSource={dataSource(fields)}
							virtual
							scroll={{ y: 300 }}
							pagination={false}
						/>
						<Template open={true}>
							<Button type="dashed" block onClick={() => add({})}>
								新增
							</Button>
						</Template>
					</Space>
				)
			}}
		</Form.List>
	)
}

export default Index
