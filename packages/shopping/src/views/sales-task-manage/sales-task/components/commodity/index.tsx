import React, { useCallback, useMemo } from 'react'
import { FCP, Source } from './interface'
import { series } from '@oms/views/sales-task/category/config'
import Drawer from '@/components/drawer'
import Title from '@oms/components/title'
import { Space, Tree, Typography } from 'antd'
import { DataNode } from '@shared/deps/antd'
import Template from '@/components/template'
import { CaretDownFilled, ExclamationCircleFilled } from '@ant-design/icons'

const filter = (source: Partial<Source>[] = [], info: FCP['info'] = {}): Partial<Source>[] => {
	const { seriesIds = [] } = info
	return source?.reduce<Partial<Source>[]>((acc, cur) => {
		const { id = 0, name, children = [] } = cur
		if (filter(children, info)?.length > 0) {
			acc.push({ id, name, children: filter(children, info) })
		} else if (seriesIds?.includes(id)) {
			acc.push({ id, name })
		}
		return acc
	}, [])
}

const Index: React.FC<Partial<FCP>> = props => {
	const treeData = useMemo(() => {
		return filter(series, props.info)
	}, [props.info])

	const titleRender = useCallback(
		(node: DataNode) => {
			const { id = 0, name } = node as Partial<{ id: number; name: string }>
			const { other } = props.info ?? {}
			return (
				<Template open={other?.has(id)} fillers={name}>
					<Space size={'middle'}>
						{name}
						<Space>
							<Typography.Text type="warning">
								<ExclamationCircleFilled />
							</Typography.Text>
							<Typography.Text type="secondary">已存在于{other?.get(id)}品类</Typography.Text>
						</Space>
					</Space>
				</Template>
			)
		},
		[props.info?.other]
	)

	return (
		<Drawer
			open={props.open}
			title="任务商品"
			loading={props.loading}
			width={600}
			onClose={props.onClose}
			closeButtonProps={{ ghost: false, value: '关闭' }}
			okButtonProps={{ show: false }}
		>
			<Space direction={'vertical'}>
				<Title message={'工装'} />
				<Tree
					treeData={treeData as DataNode[]}
					defaultExpandAll
					fieldNames={{
						title: 'name',
						key: 'id',
						children: 'children'
					}}
					showLine
					switcherIcon={<CaretDownFilled />}
					titleRender={titleRender}
				/>
			</Space>
		</Drawer>
	)
}

export default React.memo(Index)
