import React from 'react'
import TitleBar from '@/components/title-bar'
import { FormDetail } from '../../consult/components/form-detail/index'
import { applyDataColumns, getProjectColumns } from './config'
export default function index() {
	return (
		<div>
			<TitleBar label={'申请信息'}></TitleBar>
			<FormDetail
				columns={applyDataColumns()}
				// labelStyle={{ width: consultDetail?.deliveryReply?.deliveryCycle !== void 0 ? '140px' : '130px' }}
				labelStyle={{ width: '140px' }}
				datas={{}}
			></FormDetail>
			<TitleBar label={'项目信息'}></TitleBar>
			<FormDetail
				columns={getProjectColumns()}
				// labelStyle={{ width: consultDetail?.deliveryReply?.deliveryCycle !== void 0 ? '140px' : '130px' }}
				labelStyle={{ width: '140px' }}
				datas={{}}
			></FormDetail>
		</div>
	)
}
