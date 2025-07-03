import React, { useEffect, useRef } from '@shared/deps/react'
import { useBoolean, useSetState } from '@shared/deps/ahooks'
import { Spin } from '@shared/deps/antd'
import { schema, limitInfo } from './config'
import Drawer, { DrawerProps } from '@/components/drawer'
import FormRender, { FormInstance } from '@/components/form-render'

interface FCP extends Omit<DrawerProps, 'id'> {
	id: number
	tabs: string
}

const page: Record<string, Record<string, object>> = {
	project: {},
	company: {}
}

const Index: React.FC<FCP> = props => {
	const { tabs, id, open } = props
	const form = useRef<FormInstance>(null)
	const [loading, { setTrue, setFalse }] = useBoolean(false)
	useEffect(() => {
		if (id) {
			const value = page[tabs]?.[id]
			if (value) {
				form.current?.setValues(value)
			} else {
				setTrue()
				limitInfo[tabs]?.(id).then(({ data }) => {
					const { file, projectInfo, ...obj } = data
					const { id, name } = file || {}
					const value = { ...obj, ...projectInfo, file: name && id ? [{ name, id }] : void 0 }
					page[tabs][props.id] = value
					form.current?.setValues(value)
					setFalse()
				})
			}
		}
	}, [open])
	return (
		<Drawer
			title="额度申请详情"
			open={open}
			closeButtonProps={{ value: '关闭' }}
			okButtonProps={{ show: false }}
			onClose={props.onClose}
		>
			<Spin spinning={loading}>
				<FormRender ref={form} schema={schema({ tabs, id })} />
			</Spin>
		</Drawer>
	)
}

export default Index
