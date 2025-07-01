import { Button, Modal, Space, Table, Typography, message } from 'antd'
import React, { useEffect, MouseEvent, useRef } from 'react'
import { Columns, CommoditySubmit, FCP, Speci, State } from './interface'
import { useMemoizedFn, useSetState } from 'ahooks'
import { columns, failCommodityColumns, failMapping, pagination, schema, specificationColumns } from './config'
import { addPurchaseToGroup, commoditySearchPageList } from '@/api/purchase-list'
import Footer from './footer'
import FormRender, { FormInstance } from '@/components/form-render'
import { IPurchaseGoodsListItemParams } from '@/interface/purchase-list'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import style from './style.module.scss'

const Index: React.FC<Partial<FCP>> = props => {
	const form = useRef<FormInstance>(null)
	const { saleType, groupId, groupName, disabledIds, disabledCodes } = props
	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		selectQty: 0,
		pagination,
		speciSelectedRowKeys: {}
	})

	const searchBtnPage: React.FC = () => {
		const onClose = () => {
			form.current?.resetFields()
			getTableInfo({}, { pagination })
		}

		const onSearch = () => {
			form.current?.validateFields().then(values => {
				const { categoryIdList: categoryIdListCopy } = values
				const params = {
					...values,
					...pagination,
                    categoryIdList: categoryIdListCopy?.map((item: number[]) => item[item.length - 1])
				}
				getTableInfo(params, { pagination })
			})
		}

		return (
			<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
				<Button type="primary" disabled={state.loading} ghost onClick={onClose}>
					重置
				</Button>
				<Button type="primary" loading={state.loading} onClick={onSearch}>
					查询
				</Button>
			</div>
		)
	}

	const getTableInfo = (values?: object, data?: any) => {
		const params = {
			type: -3,
			// attribute: saleType,
			saleType: saleType,
			...(data?.pagination ?? state.pagination),
			...values
		}
		setState({ loading: true, ...data })
		commoditySearchPageList(params)
			.then(({ data }) => {
				const { records, total } = data as { records: Partial<Columns>[] | undefined; total: number }
				const commodityMapping = records?.reduce<State['commodityMapping']>((page, item) => {
					const { commodityId } = item
					page[commodityId ?? ''] = item
					return page
				}, {})
				const speciMapping = records?.reduce<State['speciMapping']>((page, item) => {
					const { commodityId } = item
					page[commodityId ?? ''] = item.specificationList?.reduce<State['speciMapping'][string]>(
						(page, item) => {
							const { productionCodeId } = item
							if (page) {
								page[productionCodeId ?? ''] = item
							}
							return page
						},
						{}
					)
					return page
				}, {})
				setState({
					data: records,
					total,
					selectedRowKeys: [],
					commodityMapping,
					speciSelectedRowKeys: {},
					speciMapping
				})
			})
			.finally(() => {
				setState({ loading: false })
			})
	}

	const onPaginationChange = useMemoizedFn(async (page: number, size: number) => {
		const pagination = { page: state.pagination?.size === size ? page : 1, size }
		const values = await form.current?.validateFields()
		const { categoryIdList: categoryIdListCopy } = values

		const params = {
			...values,
			...pagination,
			categoryIdList: categoryIdListCopy?.map((item: number[]) => item[item.length - 1])
		}
		getTableInfo(params, { pagination })
	})


	// 商品选择
	const onSelectChange = (selectedRowKeys: React.Key[], selectedRows: Partial<Columns>[]) => {
		const n = selectedRowKeys?.length ?? 0
		const m = Object.values(state.speciSelectedRowKeys ?? {})
			.map(item => item.length)
			.reduce((a, b) => a + b, 0)
		setState({ selectQty: n + m, selectedRowKeys })
	}

	// 规格选择
	const onSpeciSelectChange = (
		selectedRowKeys: React.Key[],
		selectedRows: Partial<Speci>[],
		commodityInfo: Partial<Columns>
	) => {
		const { speciSelectedRowKeys } = state
		const { commodityId } = commodityInfo
		if (speciSelectedRowKeys) {
			speciSelectedRowKeys[commodityId ?? ''] = selectedRowKeys
			const n = state.selectedRowKeys?.length ?? 0
			const m = Object.values(speciSelectedRowKeys ?? {})
				.map(item => item.length)
				.reduce((a, b) => a + b, 0)
			setState({ selectQty: n + m, speciSelectedRowKeys })
		}
	}

	const onSubmit = useMemoizedFn((e: MouseEvent<HTMLButtonElement>) => {
		const commodityList: IPurchaseGoodsListItemParams[] =
			state.selectedRowKeys?.map(code => {
				const { commodityCode, commodityId, commodityModel } = state.commodityMapping?.[code] ?? {}
				return {
					code: commodityCode,
					commodityId,
					model: commodityModel,
					num: 1
				}
			}) ?? []
		Object.keys(state.speciSelectedRowKeys ?? {}).forEach(key => {
			const { commodityCode, commodityId, commodityModel } = state.commodityMapping?.[key] ?? {}
			state.speciSelectedRowKeys?.[key].forEach(item => {
				const { productionCode, productionCodeId } = state.speciMapping?.[key]?.[item] ?? {}
				commodityList?.push({
					code: commodityCode,
					commodityId,
					model: commodityModel,
					num: 1,
					productionCode,
					productionCodeId
				})
			})
		})
		const params = {
			commodityList,
			groupId: groupId?.slice(0, -1),
			saleType
		}
		addPurchaseToGroup(params)
			.then(({ data }) => {
				const { failCommodityList: commodityList, failType, resultFlag } = data ?? {}
				if (resultFlag) {
					console.log(props)
					message.success(`已成功添加商品到常购分组“${groupName}”`)
					props.onOk?.(e)
					setState({ selectedRowKeys: [], speciSelectedRowKeys: {} })
				} else {
					if (commodityList?.length) {
						setState({ fail: { open: true, commodityList } })
					} else {
						message.error(failMapping[failType] ?? '')
					}
				}
			})
			.finally(() => {
				setState({ submit: false })
			})
	})

	const init = () => {
        if (props.open) {
            getTableInfo()
        } else {
            form.current?.resetFields()
        }
	}

	useEffect(init, [props.open])

	const onClose = useMemoizedFn((e: MouseEvent<HTMLButtonElement>) => {
		setState({
			pagination
		})
		props.onCancel?.(e)
	})

	return (
		<Modal
			title="选择商品"
			open={props.open}
			width={1200}
			footer={
				<Footer
					selectQty={state.selectQty}
					okButtonProps={{ loading: state.submit }}
					onClose={onClose}
					onOk={onSubmit}
				/>
			}
			onCancel={onClose}
		>
			<FormRender ref={form} schema={schema} widgets={{ searchBtnPage }} />
			<Table
				rowKey={'commodityId'}
				rowSelection={{
					type: 'checkbox',
					selectedRowKeys: state.selectedRowKeys,
					onChange: onSelectChange,
					getCheckboxProps(record) {
						const disabled =
							(record.specificationList?.length ?? 0) !== 0 ||
							disabledIds?.includes(record.commodityId ?? '') // 配置了规格的商品不可选
						return {
							disabled
						}
					}
				}}
				expandable={{
					rowExpandable: record => (record.specificationList?.length ?? 0) > 0,
					expandedRowRender: record => {
						const { commodityId } = record
						return (
							<Table
								rowKey={'productionCodeId'}
								rowSelection={{
									type: 'checkbox',
									selectedRowKeys: state.speciSelectedRowKeys?.[commodityId ?? ''],
									onChange: (selectedRowKeys: React.Key[], selectedRows: Partial<Speci>[]) => {
										onSpeciSelectChange(selectedRowKeys, selectedRows, record)
									},
									getCheckboxProps: record => {
										const disabledKey = `${commodityId}_${record.productionCodeId}`
										const disabled = disabledCodes?.includes(disabledKey)
										return {
											disabled
										}
									}
								}}
								columns={specificationColumns}
								dataSource={record.specificationList}
								pagination={false}
							/>
						)
					}
				}}
				loading={state.loading}
				columns={columns}
				dataSource={state.data}
				pagination={{
					current: state.pagination?.page,
					pageSize: state.pagination?.size,
					total: state.total,
					showSizeChanger: true,
					onChange: onPaginationChange,
					showTotal: total => `共 ${total} 条`
				}}
			/>
			<Modal
				title="操作失败"
				open={state.fail?.open}
				cancelButtonProps={{ hidden: true }}
				onOk={() => setState({ fail: { open: false, commodityList: [] } })}
			>
				<div className={style.fail_message_content}>
					<ExclamationCircleTwoTone className={style.fail_message_icon} twoToneColor="#ff4d4f" />
					<Space direction="vertical">
						<Typography.Text strong>添加商品</Typography.Text>
						<Typography.Text type="secondary">
							常购分组“{groupName}”商品已满，以下商品加入失败
						</Typography.Text>
						<Typography.Text type="danger">操作失败，请检查！</Typography.Text>
					</Space>
				</div>
				<Table columns={failCommodityColumns} dataSource={state.fail?.commodityList} pagination={false} />
			</Modal>
		</Modal>
	)
}

export default Index
