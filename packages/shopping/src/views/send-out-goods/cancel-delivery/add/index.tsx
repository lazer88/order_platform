import FormRender, { FormInstance } from '@/components/form-render'
import { FC, useRef } from 'react'
import { getSchema } from './config'
import CommodityList from './components/commodity-list'
import ScrollBar from '@/components/scroll-bar'
import { Button, Space } from 'antd'
import style from './index.module.scss'

const Index: FC = () => {
	const formRef = useRef<FormInstance>(null)

	return (
		<div>
			<ScrollBar style={{ width: 'calc(100% - 10px)', height: 'calc(var(--content-scroll-height) - 48px)' }}>
				<FormRender ref={formRef} schema={getSchema()} widgets={{ CommodityList }}></FormRender>
			</ScrollBar>
			<div className={style['submit-bottom']}>
				<Space>
					<Button type="primary" ghost>
						取消
					</Button>
					<Button type="primary">提交</Button>
				</Space>
			</div>
		</div>
	)
}
export default Index
