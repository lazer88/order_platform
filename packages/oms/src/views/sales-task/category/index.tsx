import React, { useCallback, useEffect, useMemo, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useMemoizedFn, useSetState, useSize } from 'ahooks'
import { Button, Empty, Input, Modal, Space, Spin, Tree, Typography } from 'antd'
import { CaretDownFilled } from '@ant-design/icons'
import { DataNode } from 'rc-tree/es/interface'
import { State } from './interface'
import { getOmitByName, traverse } from './util'
import { getCategoryTree } from '@/api/commodity'
import type RcTree from 'rc-tree'
import Template from '@/components/template'
import Title from '@/components/title'
import style from './style.module.scss'
import _ from 'lodash'
import { eventBus } from '@/utils'

const category: DataNode[] = [
	{
		title: '家装',
		key: 1
	},
	{
		title: '工装品类',
		children: [
			{
				title: '冷水机组',
				children: [
					{
						title: '离心机组',
						key: 5
					}
				],
				key: 3
			},
			{
				title: '冷冻机组',
				key: 4
			}
		],
		key: 2
	}
]

const categoryMap = traverse(category)

const Index: React.FC = () => {
	const treeContainerRef = useRef<HTMLDivElement>(null)
	const treeRef = useRef<RcTree>(null)
	const { state: History } = useLocation()
	const [state, setState] = useSetState<Partial<State>>({})

	const title = useMemo(() => {
		const [first] = state.selectedKeys ?? []
		return categoryMap.get(first)
	}, [state.selectedKeys])
	const treeSize = useSize(treeContainerRef)

	const onSelect = useMemoizedFn((selectedKeys: React.Key[]) => {
		if (selectedKeys.length === 0 || selectedKeys === state.selectedKeys) return
		if (state.edit?.open) {
			setState({ edit: { ...state.edit, comfirm: true, selectedKeys } })
		} else {
			setState({ selectedKeys })
			eventBus.$emit('update-sub-menu', { ...History, selectedKeys })
		}
	})

	const saveConfirmFoot = useCallback(
		(
			originNode: React.ReactNode,
			extra: {
				OkBtn: React.FC
				CancelBtn: React.FC
			}
		) => {
			const { CancelBtn, OkBtn } = extra
			const onNotSave = useMemoizedFn(() => {
				const { selectedKeys } = state.edit ?? {}
				setState({ selectedKeys, edit: void 0 })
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
		const data = getOmitByName(value, state.base)
		setState({ data })
		console.log(value, getOmitByName(value, state.base), state.base)
	})

	const onConfirmCancel = useMemoizedFn(() => {
		setState({ edit: { ...state.edit, comfirm: false } })
	})

	const onConfirmSave = useMemoizedFn(() => {
		const { selectedKeys } = state.edit ?? {}
		onSave()
		// setState({ selectedKeys, edit: void 0 })
	})

	const onSave = useMemoizedFn(() => {
		// TODO: 保存
		setState({ edit: { ...state.edit, submit: true } })
		console.log('保存', treeRef.current?.state.checkedKeys)
	})

	const init = useMemoizedFn(() => {
		const [{ key } = {}] = category
		const keys = key ? [key] : void 0
		const { selectedKeys = keys } = History ?? {}
		getCategoryTree()
			.then(({ data }) => {
				setState({ selectedKeys, base: data, data })
			})
			.finally(() => {
				setState({ loading: false })
			})
	})

	useEffect(init, [])

	return (
		<Spin spinning={state.loading}>
			<div className={style.container}>
				<Space className={style.category} direction="vertical">
					<Title message={'任务品类'} />
					<Tree
						selectedKeys={state.selectedKeys}
						showLine
						switcherIcon={<CaretDownFilled />}
						defaultExpandAll
						treeData={category}
						onSelect={onSelect}
					/>
				</Space>
				<div className={style.content}>
					<Title message={title} />
					<Space>
						<Input.Search enterButton placeholder="请输入内容" allowClear onSearch={onSearch} />
						<Template
							open={state.edit?.open}
							fillers={
								<Button type="primary" onClick={() => setState({ edit: { open: true } })}>
									编辑
								</Button>
							}
						>
							<Space>
								<Button type="primary" ghost onClick={() => setState({ edit: void 0 })}>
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
						<Template open={!!state.data?.length} fillers={<Empty style={{ width: 240 }} />}>
							<Tree
								ref={treeRef}
								showLine
								checkable
								checkStrictly
								selectable={false}
								defaultExpandAll
								disabled={!state.edit?.open}
								switcherIcon={<CaretDownFilled />}
								treeData={state.data as DataNode[]}
								fieldNames={{
									title: 'name',
									key: 'id',
									children: 'children'
								}}
								height={treeSize?.height}
								titleRender={node => {
									return (node as unknown as { name: string }).name
								}}
							/>
						</Template>
					</div>
				</div>
			</div>
		</Spin>
	)
}

export { category, categoryMap }

export default React.memo(Index)
