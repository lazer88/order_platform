import React, { Ref, useEffect, useRef } from '@shared/deps/react'
import DrawerView from '@/components/drawer'
import { TDrawer } from '..'
import { FormDetail } from '../../common-components/form-detail'
import { getColumns } from './config'
import { useBoolean } from '@/hooks'
import { detailStore } from '@/api/auth-management'
import { useSetState } from '@shared/deps/ahooks'
type IProps = {
	detailOpen: { open: boolean; detailId: number }
	setDetailOpen: any
}
export default function index({ detailOpen, setDetailOpen }: IProps) {
	const drawerRef = useRef<HTMLDivElement>(null)
	const [phoneShow, setPhoneShow] = useBoolean(false)
	const [detail, setDetail] = useSetState({})
	useEffect(() => {
		if (detailOpen.open) {
			getDetail()
		}
	}, [detailOpen.open,phoneShow])
	const getDetail = async () => {
		let { data } = await detailStore({ id: detailOpen.detailId, isPhoneNumberDesensitization: !phoneShow })
		setDetail(data)
	}
	return (
		<DrawerView
			width={560}
			ref={drawerRef}
			title={'查看'}
			open={detailOpen.open}
            okButtonProps={{show:false}}
            closeButtonProps={{value:'关闭'}}
			onClose={() => setDetailOpen({ open: false })}
		>
			<FormDetail columns={getColumns(phoneShow, setPhoneShow)} datas={detail}></FormDetail>
		</DrawerView>
	)
}
