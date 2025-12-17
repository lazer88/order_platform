import React, { useCallback, useEffect, useMemo, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useMemoizedFn, useSetState, useSize } from 'ahooks'
import { Button, Empty, Form, Input, message, Modal, Space, Spin, Tree, Typography } from 'antd'
import { CaretDownFilled, ExclamationCircleFilled } from '@ant-design/icons'
import { DataNode } from 'rc-tree/es/interface'
import { State } from './interface'
import { getOmitByName, getSeriesOtherCategoryMap, listToTree, traverse } from './util'
import { getCategoryTree } from '@/api/order-management/merchant-pick-up'
import { getCategory, getCategoryRelationById, getCategorySave } from '@/api/sales-task/category'
import { eventBus } from '@/utils'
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

	const CATEGORY_MAP = useMemo(() => traverse(state.category?.data || []), [state.category?.data])

	const title = useMemo(() => {
		const [first] = state.category?.selectedKeys ?? []
		return CATEGORY_MAP.get(first)
	}, [state.category?.selectedKeys, CATEGORY_MAP])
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
							<Typography.Text type="secondary">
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
		if (selectedKeys.length === 0 || selectedKeys === state.category?.selectedKeys) return
		if (state.edit?.open) {
			setState({ edit: { ...state.edit, comfirm: true, selectedKeys } })
		} else {
			const [first] = selectedKeys
			setState({ category: { ...state.category, selectedKeys }, tree: { ...state.tree, loading: true } })
			getCorrelationByKey(first).then(({ seriesIds, seriesInOtherCategory }) => {
				form.resetFields()
				setState({
					tree: {
						...state.tree,
						loading: false,
						data: state.tree?.base,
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

	const onSearch = useMemoizedFn((value: string) => {
		const data = getOmitByName(value, state.tree?.base)
		setState({ tree: { ...state.tree, data } })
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
			const { selectedKeys = [] } = state.category ?? {}
			const { checkedKeys } = state.tree ?? {}
			const [productionCategoryId] = selectedKeys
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

	const onCheck = useMemoizedFn(checked => {
		const { checked: checkedKeys } = checked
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

	const treeDataInit = useMemoizedFn(async () => {
		try {
			const task = [
				getCategory().then(({ data }) => listToTree(data)),
				getCategoryTree().then(({ data }) => data)
			]
			const [category = [], base] = await Promise.all(task)
			const [{ id } = {}] = category
			const keys = id ? [id] : void 0
			const { selectedKeys = keys } = History ?? {}
			const { seriesIds, seriesInOtherCategory } = await getCorrelationByKey(selectedKeys?.[0])
			setState({
				loading: false,
				category: { selectedKeys, data: category },
				tree: {
					loading: false,
					defaultCheckedKeys: seriesIds,
					checkedKeys: seriesIds,
					seriesInOtherCategory,
					base,
					data: base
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
		<Spin spinning={state.loading}>
			<div className={style.container}>
				<Space className={style.category} direction="vertical">
					<Title message={'任务品类'} />
					<Tree
						selectedKeys={state.category?.selectedKeys}
						showLine
						switcherIcon={<CaretDownFilled />}
						expandedKeys={Array.from(CATEGORY_MAP.keys())}
						fieldNames={{
							title: 'name',
							key: 'id',
							children: 'children'
						}}
						treeData={state.category?.data as DataNode[]}
						onSelect={onSelect}
					/>
				</Space>
				<div className={style.content}>
					<Title message={title} />
					<Space size={'middle'}>
						<Form form={form}>
							<Form.Item name={'category'} noStyle>
								<Input.Search enterButton placeholder="请输入内容" allowClear onSearch={onSearch} />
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
								<Button type="primary" ghost onClick={onEditCancel}>
									取消
								</Button>
								<Button type="primary" loading={state.edit?.submit} onClick={onSave}>
									保存
								</Button>
							</Space>
						</Template>
						<Modal
							title="保存修改确认"
							open={state.edit?.comfirm}
							maskClosable={false}
							footer={saveConfirmFoot}
							okText="保存"
							okButtonProps={{ loading: state.edit?.submit }}
							onCancel={onConfirmCancel}
							onOk={onConfirmSave}
						>
							<Typography.Text>是否保存当前任务品类关联类目的修改？</Typography.Text>
						</Modal>
					</Space>
					<div ref={treeContainerRef} className={style.tree}>
						<Template open={!!state.tree?.data?.length} fillers={<Empty style={{ width: 240 }} />}>
							<Spin spinning={state.tree?.loading}>
								<Tree
									showLine
									checkable
									checkStrictly
									selectable={false}
									defaultExpandAll
									disabled={!state.edit?.open}
									switcherIcon={<CaretDownFilled />}
									checkedKeys={state.tree?.checkedKeys}
									treeData={state.tree?.data as DataNode[]}
									fieldNames={{
										title: 'name',
										key: 'id',
										children: 'children'
									}}
									height={treeSize?.height}
									titleRender={titleRender}
									onCheck={onCheck}
								/>
							</Spin>
						</Template>
					</div>
				</div>
			</div>
			{messageContext}
		</Spin>
	)
}

// export { category, categoryMap }

export default React.memo(Index)
