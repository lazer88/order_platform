import { ChangeEvent } from '@shared/deps/react'
import { Button, Input } from '@shared/deps/antd'
import modules from './index.module.scss'
import { useLocation } from 'react-router-dom'

interface Iprops {
	className?: string
	onKeywordsChange: (e: string) => void
}

export default (props: Iprops) => {
	const { state } = useLocation()
	return (
		<div className={`${props.className} ${modules.banner}`}>
			<div className="banner-content"></div>
			<Input.Search
				value={state?.keywords}
				placeholder="请输入商品分类/名称/型号/编码"
				enterButton="搜索"
                maxLength={100}
				onSearch={props.onKeywordsChange}
			/>
		</div>
	)
}
