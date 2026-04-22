import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from '@shared/deps/react'
import { headerSchema } from './config'
import { FCP, Locations, State } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Divider, Space, Spin, Typography } from '@shared/deps/antd'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import style from './style.module.scss'
import { useLocation } from 'react-router-dom'
import { AContext } from '@/components/approval'
import ReactBus from '@/utils/react-bus'
import TitleBar from '@/components/title-bar'
import { notSecondCategoryOrderApprovalDetail, receiptApprovalDetail } from '@/api/order-management/receipt-approval'
import FileShow from '@/components/file-show'
const ViewContext = createContext<Partial<State>>({})

const Index = React.forwardRef<FormInstance, Partial<FCP>>((props, ref) => {
	const { listType } = props

	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({ loading: true })
	useEffect(() => {
		init()
	}, [])
	const init = useMemoizedFn(() => {
		const { id, businessKey, formData = {} } = History ?? {}
		let getId = businessKey ?? id
		if (!getId) return
		let api = listType ? notSecondCategoryOrderApprovalDetail : receiptApprovalDetail
		api(Number(getId))
			.then(res => {
				console.log(res)
				setState({ values: res.data })
			})
			.finally(() => {
				props.onAsyncInit?.()
				setState({ loading: false })
			})
	})
	return (
		<Spin wrapperClassName={style.wrapper} spinning={state.loading}>
			<ViewContext.Provider value={state}>
				<Space className={style.header} direction="vertical">
					<Typography.Text strong>收货函审批单号：{state.values?.code ?? '--'}</Typography.Text>
					<div className={style.header_info}>
						{headerSchema.map((item, index) => {
							const { title, dataIndex } = item
							return (
								<Space className={style.header_info_item} direction="vertical" key={index}>
									<Typography.Text type="secondary">{title}</Typography.Text>
									<Typography.Text className={style.header_info_item_value}>
										{state.values?.[dataIndex] ?? '--'}
									</Typography.Text>
								</Space>
							)
						})}
					</div>
				</Space>
				<Divider />
				<TitleBar label={'文件信息'} />
				<div className={style.fileData}>
					<div>
						<span>收货函文件：</span>{' '}
						<FileShow
							file={
								state?.values?.receiptFile
									? JSON.parse(state?.values?.receiptFile)?.map((v: any) => ({
											...v,
											name: v.fileName,
											src: v.fileUrl
									  }))
									: []
							}
						></FileShow>
					</div>
					<div>
						<span>厂家发货函文件：</span>{' '}
						{state?.values?.shippingFile?.ossUrl ? (
							<FileShow
								file={
									state?.values?.shippingFile
										? [{ ...state?.values?.shippingFile, src: state?.values?.shippingFile?.ossUrl }]
										: []
								}
							></FileShow>
						) : (
							<>待上传</>
						)}
					</div>
				</div>
			</ViewContext.Provider>
		</Spin>
	)
})

export default Index
