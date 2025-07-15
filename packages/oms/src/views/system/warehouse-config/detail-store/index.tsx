import React, { Ref, useEffect, useRef } from '@shared/deps/react'
import DrawerView from '@/components/drawer'
import { getColumns } from './config'
import { useBoolean } from '@/hooks'
import { useSetState } from '@shared/deps/ahooks'
import { FormDetail } from '@/views/auth-management/common-components/form-detail'
import { getDesensitizedDetail, warehouseConfigGetDetail } from '@/api/system/warehouse-config'
import { Spin } from '@shared/deps/antd'
type IProps = {
	detailOpen: { open: boolean; detailId: number }
	setDetailOpen: any
}
export default function index({ detailOpen, setDetailOpen }: IProps) {
	const drawerRef = useRef<HTMLDivElement>(null)
	const [phoneShow, setPhoneShow] = useBoolean(false)
	const [loading, setLoading] = useBoolean(false)
	const [detail, setDetail] = useSetState({})
	useEffect(() => {
		if (detailOpen.open) {
			getDetail()
		}
	}, [detailOpen.open, phoneShow])
	const getDetail = async () => {
		setLoading.on()
		if (phoneShow) {
			let { data } = await warehouseConfigGetDetail(detailOpen.detailId)
			setDetail(data)
		} else {
			let { data } = await getDesensitizedDetail(detailOpen.detailId)
			setDetail(data)
		}
		setLoading.off()
	}
	return (
		<DrawerView
			width={560}
			ref={drawerRef}
			title={'查看'}
			open={detailOpen.open}
			okButtonProps={{ show: false }}
			closeButtonProps={{ value: '关闭' }}
			onClose={() => setDetailOpen({ open: false })}
		>
			<Spin spinning={loading}>
				<FormDetail columns={getColumns(phoneShow, setPhoneShow)} datas={detail}></FormDetail>
			</Spin>
		</DrawerView>
	)
}
