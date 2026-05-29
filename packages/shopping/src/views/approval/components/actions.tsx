import React, { useContext } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { useNavigate } from 'react-router-dom'
import { StateContext, TABS_CODE } from '../config'
import { Columns } from '../interface'
import { Typography } from '@shared/deps/antd'
import { processMap } from './drawer-map/config'
import Template from '@/components/template'
import style from '../style.module.scss'

const Index: React.FC<Partial<Columns>> = props => {
	const navigate = useNavigate()
	const { status, allowReinitiate, processKey, processInstanceId } = props
	const { loading, formData, firstBusinessKey, setStateContext } = useContext(StateContext)
	const { tabs = TABS_CODE.CREATE, businessSector = firstBusinessKey } = formData ?? {}
	const business = businessSector?.replace(/[A-Z]/g, e => `-${e.toLowerCase()}`)
	const IS_CREATE = tabs === TABS_CODE.CREATE
	const VIEW_TEXT = tabs === TABS_CODE.APPROVAL && status === 1 ? '去审批' : '查看表单'
	const UPDATE = IS_CREATE && status === 3 && allowReinitiate!

	/** 查看进度 */
	const onOpenProgress = () => {
		const list = ['order_delivery_info_domestic_ship_update']
		const showProgressName = list.some(item => item === processKey)
		setStateContext?.({ progress: { open: true, showProgressName, processInstanceId } })
	}

	const onView = () => {
		if (processMap.includes(processKey ?? '')) {
			setStateContext?.({ drawer: { open: true, businessSector, ...props, VIEW_TEXT } })
		} else {
			const params = business === 'finance-price-application' ? { type: 'approve' } : {}
			navigate(toPath(`/approval/${business}/view`), { state: { ...props, ...params } })
		}
	}

	const onUpdate = () => {
		navigate(toPath(`/approval/${business}/update`), { state: props })
	}

	return (
		<div className={style.actions}>
			<Template open={IS_CREATE && !loading}>
				<Template type="btn" src={`/approval/${business?.replaceAll('_', '-')}/progress`}>
					<Typography.Link onClick={onOpenProgress}>查看进度</Typography.Link>
				</Template>
			</Template>
			<Typography.Link onClick={onView}>{VIEW_TEXT}</Typography.Link>
			<Template open={UPDATE}>
				<Typography.Link onClick={onUpdate}>修改表单</Typography.Link>
			</Template>
		</div>
	)
}

export default Index
