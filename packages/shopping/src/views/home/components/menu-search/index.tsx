import useLocation from '@/hooks/use-location'
import { useEffect, useState, useRef } from '@shared/deps/react'

import { Button, Cascader, Tabs } from '@shared/deps/antd'
import { CascaderProps } from 'rc-cascader'
import { UnorderedListOutlined } from '@ant-design/icons'
import { items } from './config'
import modules from './index.module.scss'
import { getDeliveryCategoryTree } from '@/api/home'

interface Iprops {
	showSearch?: boolean
	className?: string
	defaultActiveKey?: string
	onCascaderChange: CascaderProps['onChange']
	onChange: (e: string) => void
	onSet?: (e: string) => void
	onReset?: () => void
}

export interface CategoryTree {
	children: CategoryTree[] // 子节点
	disable: boolean // 是否不可选, true-不可选, false-可选
	id: number // 主键
	level: number // 类目等级
	name: string // 类目名称
	parentId: number // 父级id
}

export default (props: Iprops) => {
	const { showSearch = true, defaultActiveKey } = props
	const { state } = useLocation()
	const formRef = useRef(null)
	const _getDeliveryCategoryTree = async () => {
		const res: { data: CategoryTree[] } = await getDeliveryCategoryTree()
		const { data } = res
		return data
	}
	useEffect(() => {
		if (defaultActiveKey && ['2', '9'].includes(defaultActiveKey) ){
			_getDeliveryCategoryTree().then(res => {
				// @ts-ignore
				// @ts-ignore
				formRef.current?.current.setSchemaByPath('categoryIdList', {
					props: {
						options: res
					}
				})
			})
		}
	}, [defaultActiveKey])
	return (
		<div className={`${modules.menu_search} search-page`}>
			<div className="contenter">
				{/* <Button className="classification" type="primary" icon={<UnorderedListOutlined />}>
					分类导航
					<Cascader value={state?.classification} multiple options={[]} onChange={props.onCascaderChange} />
				</Button> */}
				{showSearch && (
					<Tabs
						activeKey={defaultActiveKey}
						items={items(props.onSet, props.onReset, formRef)}
						onChange={props.onChange}
					/>
				)}
			</div>
		</div>
	)
}
