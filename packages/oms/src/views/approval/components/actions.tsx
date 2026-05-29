import React, { useContext, useRef } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useNavigate } from 'react-router-dom'
import { AContext, dict, TABS_CODE, BusinessSectorList } from '../config'
import { Columns } from '../interface'
import { Typography } from '@shared/deps/antd'
import Template from '@/components/template'
import style from '../style.module.scss'
import { processMap } from './drawer-map/config'

const Index: React.FC<Partial<Columns>> = props => {
	const navigate = useNavigate()
	const { status, allowReinitiate, processKey, processInstanceId } = props
	const [firstBusiness] = BusinessSectorList ?? []

	const { loading, formData, setAContext } = useContext(AContext)
	const { tabs = TABS_CODE.CREATE, businessSector = firstBusiness?.value } = formData ?? {}
	const business = businessSector?.replace(/[A-Z]/g, e => `-${e.toLowerCase()}`) ?? ''
	const IS_CREATE = tabs === TABS_CODE.CREATE
	const VIEW_TEXT = tabs === TABS_CODE.APPROVAL && status === 1 ? '去审批' : '查看表单'
	const UPDATE = IS_CREATE && status === 3 && allowReinitiate!
	/** 查看进度 */
	const onOpenProgress = () => {
		setAContext?.({ progress: { open: true, processInstanceId } })
	}
	const { id, ...rest } = props

	const onView = () => {
		console.log(business, processKey, processMap)
		// return
		if (processMap.includes(processKey ?? '')) {
			setAContext?.({ drawer: { open: true, businessSector, ...rest, VIEW_TEXT } })
		} else {
			const params =
				processKey === 'finance_price_application_commercial_request_estimate'
					? { type: 'ASapprove' }
					: ['finance-price-application'].includes(business)
					? { type: 'approve' }
					: {}
			navigate(toAdminPath(`/approval/${business}/view`), { state: { ...rest, ...params } })
		}
	}

	const onUpdate = () => {
		if (['finance-price-application'].includes(business)) {
			// 可编辑-授予预估
			const getPath = !['finance_price_application_commercial_estimate'].includes(processKey ?? '')
				? processKey ?? ''
				: business
			const params = { type: 'editEstimatedPrice' }
			navigate(toAdminPath(`/approval/${getPath}/update`), { state: { ...rest, ...params } })
		} else {
			navigate(toAdminPath(`/approval/${business}/update`), { state: { ...rest } })
		}
	}

	return (
		<div className={style.actions}>
			<Template path={`/approval/${business}/progress`}>
				<Typography.Link onClick={onOpenProgress}>查看进度</Typography.Link>
			</Template>
			<Template path={`/approval/${business}/view`}>
				<Typography.Link onClick={onView}>{VIEW_TEXT}</Typography.Link>
			</Template>
			<Template open={UPDATE}>
				<Typography.Link onClick={onUpdate}>修改表单</Typography.Link>
			</Template>
		</div>
	)
}

export default Index
