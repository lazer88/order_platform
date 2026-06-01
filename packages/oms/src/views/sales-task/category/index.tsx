import useLocation from '@/hooks/use-location'
import React, { useCallback, useEffect, useMemo, useRef } from 'react'

import { useMemoizedFn, useSetState, useSize } from 'ahooks'
import { Button, Empty, Form, Input, message, Modal, Space, Spin, Tree, Typography } from 'antd'
import { CaretDownFilled, ExclamationCircleFilled, ExclamationCircleOutlined, SearchOutlined } from '@ant-design/icons'
import { DataNode } from 'rc-tree/es/interface'
import { Commodity, State } from './interface'
import { getOmitByName, getSeriesOtherCategoryMap } from './util'
import { getCategoryRelationById, getCategorySave } from '@/api/sales-task/category'
import { eventBus } from '@/utils/common'
import { category, CATEGORY_MAP, series } from './config'
import Template from '@/components/template'
import Title from '@/components/title'
import style from './style.module.scss'
import _ from 'lodash'

const Index: React.FC = () => {
	const [form] = Form.useForm()
	const treeContainerRef = useRef<HTMLDivElement>(null)
	const [messageApi, messageContext] = message.useMessage()
	const { state: History } = useLocation()
	const [state, setState] = useSetState<Partial<State>>({})

	const title = useMemo(() => {
		const [first] = state.category ?? []
		return CATEGORY_MAP.get(first)?.name ?? '--'
	}, [state.category, CATEGORY_MAP])
	const treeSize = useSize(treeContainerRef)

	const titleRender = useCallback(
		(node: DataNode) => {
			const { id = 0, name } = node as Partial<{ id: number; name: string }>
			return (
				<Template open={state.tree?.seriesInOtherCategory?.has(id)} fillers={name}>
					<Space size={'middle'}>
						{name}
						<Space>
							<Typography.Text type="warning">
								<ExclamationCircleFilled />
							</Typography.Text>
							<Typography.Text type="warning">
								已存在于{state.tree?.seriesInOtherCategory?.get(id)}品类
							</Typography.Text>
						</Space>
					</Space>
				</Template>
			)
		},
		[state.tree?.seriesInOtherCategory]
	)

	const onSelect = useMemoizedFn((selectedKeys: React.Key[]) => {
		if (selectedKeys.length === 0 || selectedKeys === state.category) return
		if (state.edit?.open) {
			setState({ edit: { ...state.edit, comfirm: true, selectedKeys } })
		} else {
			const [first] = selectedKeys
			setState({ loading: true, category: selectedKeys })
			getCorrelationByKey(first).then(({ seriesIds, seriesInOtherCategory }) => {
				form.resetFields()
				setState({
					loading: false,
					tree: {
						...state.tree,
						data: series,
						defaultCheckedKeys: seriesIds,
						checkedKeys: seriesIds,
						seriesInOtherCategory
					}
				})
			})
			eventBus.$emit('update-sub-menu', { ...History, selectedKeys })
		}
	})

	const saveConfirmFoot = useCallback(
		(_, extra: { OkBtn: React.FC; CancelBtn: React.FC }) => {
			const { CancelBtn, OkBtn } = extra
			const onNotSave = useMemoizedFn(() => {
				const { selectedKeys = [] } = state.edit ?? {}
				setState({ edit: void 0 })
				setTimeout(() => {
					onSelect(selectedKeys)
				}, 300)
			})
			return (
				<>
					<CancelBtn />
					<Button type="primary" ghost onClick={onNotSave}>
						不保存
					</Button>
					<OkBtn />
				</>
			)
		},
		[state.edit]
	)

	const onSearch = useMemoizedFn(() => {
		form.validateFields().then(formData => {
			const { category } = formData
			const data = getOmitByName(category, series)
			const flatten = (tree: Partial<Commodity>[] = []): number[] => {
				return tree?.reduce<number[]>((acc, cur) => {
					const { parentId = 0, children = [] } = cur
					acc.push(parentId)
					return acc.concat(flatten(children))
				}, [])
			}
			const expandedKeys = category ? _.uniq(flatten(data)) : series.map(({ id = 0 }) => id)
			setState({ tree: { ...state.tree, expandedKeys, data } })
		})
	})

	const onConfirmCancel = useMemoizedFn(() => {
		setState({ edit: { ...state.edit, comfirm: false } })
	})

	const onConfirmSave = useMemoizedFn(() => {
		const { selectedKeys = [] } = state.edit ?? {}
		onSave().then(() => onSelect(selectedKeys))
	})

	const onEditCancel = useMemoizedFn(() => {
		const { defaultCheckedKeys } = state.tree ?? {}
		setState({ edit: void 0, tree: { ...state.tree, checkedKeys: defaultCheckedKeys } })
	})

	const onSave = useMemoizedFn(() => {
		return new Promise<void>((resolve, reject) => {
			const { checkedKeys } = state.tree ?? {}
			const [productionCategoryId] = state.category ?? []
			const params = { productionCategoryId, seriesIdList: checkedKeys }
			setState({ edit: { ...state.edit, submit: true } })
			getCategorySave(params)
				.then(() => {
					messageApi.success('保存成功')
					setState({ edit: void 0 })
					resolve()
				})
				.catch(() => {
					setState({ edit: { ...state.edit, submit: false } })
					reject()
				})
		})
	})

	const onCheck = useMemoizedFn(checkedKeys => {
		setState({ tree: { ...state.tree, checkedKeys } })
	})

	const getCorrelationByKey = useMemoizedFn(async (key: React.Key = 0) => {
		try {
			const { data } = await getCategoryRelationById(key as number)
			const { seriesIds, seriesInOtherCategoryList } = data
			const seriesInOtherCategory = getSeriesOtherCategoryMap(seriesInOtherCategoryList)
			return { seriesIds, seriesInOtherCategory }
		} catch (error) {
			throw error
		}
	})

	const onExpand = useMemoizedFn(expandedKeys => {
		setState({ tree: { ...state.tree, expandedKeys } })
	})

	const treeDataInit = useMemoizedFn(async () => {
		try {
			const [{ id } = {}] = category
			const keys = id ? [id] : void 0
			const { selectedKeys = keys } = History ?? {}
			const { seriesIds, seriesInOtherCategory } = await getCorrelationByKey(selectedKeys?.[0])
			const expandedKeys = series.map(({ id = 0 }) => id)
			setState({
				loading: false,
				category: selectedKeys,
				tree: {
					expandedKeys,
					defaultCheckedKeys: seriesIds,
					checkedKeys: seriesIds,
					seriesInOtherCategory,
					data: series
				}
			})
		} catch (error) {
			throw error
		}
	})

	const init = useMemoizedFn(() => {
		treeDataInit()
	})

	useEffect(init, [])

	return (
		<div className={style.container}>
			<Space className={style.category} direction="vertical">
				<Title message={'任务品类'} />
				<Template open={!!state.category?.length} fillers={<Empty />}>
					<Tree
						selectedKeys={state.category}
						switcherIcon={<CaretDownFilled />}
						expandedKeys={Array.from(CATEGORY_MAP.keys())}
						fieldNames={{
							title: 'name',
							key: 'id',
							children: 'children'
						}}
						treeData={category as DataNode[]}
						onSelect={onSelect}
					/>
				</Template>
			</Space>
			<div className={style.content}>
				<Title
					message={title}
					addonAfter={
						<Typography.Text>
							已选择<Typography.Link>{state.tree?.checkedKeys?.length ?? 0}</Typography.Link>项
						</Typography.Text>
					}
				/>
				<Space size={'middle'}>
					<Form form={form}>
						<Form.Item name={'category'} noStyle>
							<Input
								placeholder="请输入内容"
								maxLength={100}
								allowClear
								suffix={
									<Typography.Text type="secondary">
										<SearchOutlined />
										<button type="submit" hidden onClick={onSearch} />
									</Typography.Text>
								}
								onClear={onSearch}
							/>
						</Form.Item>
					</Form>
					<Template
						open={state.edit?.open}
						fillers={
							<Button type="primary" onClick={() => setState({ edit: { open: true } })}>
								编辑
							</Button>
						}
					>
						<Space size={'middle'}>
							<Button type="primary" loading={state.edit?.submit} onClick={onSave}>
								保存
							</Button>
							<Button type="primary" ghost onClick={onEditCancel}>
								取消
							</Button>
						</Space>
					</Template>
					<Modal
						title="操作确认"
						open={state.edit?.comfirm}
						maskClosable={false}
						footer={saveConfirmFoot}
						okText="保存"
						okButtonProps={{ loading: state.edit?.submit }}
						onCancel={onConfirmCancel}
						onOk={onConfirmSave}
					>
						<Space direction={'vertical'}>
							<Typography.Text strong style={{ paddingLeft: 22 }}>
								是否保存修改
							</Typography.Text>
							<Typography.Text type={'danger'}>
								<Space>
									<ExclamationCircleOutlined />
									是否保存当前任务品类关联类目的修改？
								</Space>
							</Typography.Text>
						</Space>
					</Modal>
				</Space>
				<div ref={treeContainerRef} className={style.tree}>
					<Template open={!!state.tree?.data?.length} fillers={<Empty style={{ width: 240 }} />}>
						<Spin spinning={state.loading}>
							<Tree
								checkable
								selectable={false}
								expandedKeys={state.tree?.expandedKeys}
								disabled={!state.edit?.open}
								switcherIcon={<CaretDownFilled />}
								checkedKeys={state.tree?.checkedKeys}
								treeData={state.tree?.data as DataNode[]}
								fieldNames={{ title: 'name', key: 'id', children: 'children' }}
								height={treeSize?.height}
								titleRender={titleRender}
								onExpand={onExpand}
								onCheck={onCheck}
							/>
						</Spin>
					</Template>
				</div>
			</div>
			{messageContext}
		</div>
	)
}

// export { category, categoryMap }

export default React.memo(Index)
