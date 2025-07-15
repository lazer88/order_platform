import TitleBar from '@/components/title-bar'
import { Button, ButtonProps, Descriptions, Modal, ModalProps, Table } from '@shared/deps/antd'
import React from '@shared/deps/react'
import { FormDatas, FormDatasColumns } from '../../detail/components/common'
import FileShow from '@/components/file-show'
import { TInfoVO, customizedObj } from '../../create/interface'
import { ColumnsType } from '@shared/deps/antd'
import OverLine from '@/components/overLine'
import { downloadByFileId } from '@/api/home'
import { downLoadFileFromID, downloadFileFromStream } from '@/utils/common'
import { customizeDownloadByFileIds } from '@/api/order/detail'
interface iButtonType extends ButtonProps {
	showLoading?: boolean
	show?: boolean
	key?: string | number
}
export type ModuleProps = {
	customizedDetail: customizedObj
	okButtonProps?: iButtonType
	closeButtonProps?: iButtonType
	onOk?: () => void
	loading?: boolean
	tips?: boolean
	onCancel?: () => void
	footer?: JSX.Element[] | iButtonType[]
} & ModalProps
export default function index({ customizedDetail, footer, onCancel, loading, onOk, ...props }: ModuleProps) {
	console.log(customizedDetail)
	const conColumns: FormDatasColumns = [
		{
			value: 'commodityModel',
			label: '型号：',
			span: 12
		},
		{
			value: 'commodityCode',
			label: '编码：',
			span: 12
		}
	]
	const cusColumns: FormDatasColumns = [
		{
			value: 'isUserCustomization',
			label: '自定义：',
			span: 24,
			render: (value, record) => {
				return value ? '是' : null
			}
		},
		{
			value: 'userCustomizationContent',
			label: '详细描述：',
			span: 24,
			render: (value, record) => value ?? null
		},
		{
			value: 'relatedFileList',
			label: '附件：',
			span: 24,
			render: value => {
				return (
					<FileShow
						onClick={e => {
							downLoadFileFromID(
								{ fileIds: [e.id], fileType: 'customized_file' },
								e?.name,
								customizeDownloadByFileIds
							)
						}}
						showNum={2}
						file={value}
						width={'360px'}
					></FileShow>
				)
			}
		}
	]
	const TabColumns: ColumnsType<TInfoVO> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: '60px',
			render: (text: string, record, index: number) => index + 1
		},
		{
			title: '非标点',
			dataIndex: 'name',
			width: '130px',
			ellipsis: true
			// render: text => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '非标点说明',
			dataIndex: 'instruction',
			width: '240px',
			ellipsis: true
			// render: text => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod',
			width: '100px'
		},
		{
			title: '详细描述',
			dataIndex: 'detail',
			width: '150px'
		}
	]
	const formatFooter =
		footer && React.isValidElement(footer[0]) ? (
			footer
		) : (
			<>
				{footer &&
					(footer as iButtonType[]).map((o, i) => (
						<Button key={i} {...o} loading={o.showLoading ? loading : undefined}>
							{o.value}
						</Button>
					))}
			</>
		)
	return (
		<Modal
			{...props}
			footer={
				footer ? (
					formatFooter
				) : (
					<>
						{props.closeButtonProps?.show !== false && (
							<Button type="primary" ghost onClick={onCancel}>
								{props.closeButtonProps?.value || '取消'}
							</Button>
						)}
						{props.okButtonProps?.show !== false && (
							<Button type="primary" loading={props.okButtonProps?.loading} onClick={onOk}>
								{props.okButtonProps?.value || '确定'}
							</Button>
						)}
					</>
				)
			}
			width={1200}
			onCancel={onCancel}
		>
			<TitleBar label="参考机型" />
			<FormDatas columns={conColumns} datas={customizedDetail} />
			<TitleBar label="定制要求" />
			{!customizedDetail?.isUserCustomization ? (
				<div style={{ marginBottom: '20px' }}>
					<Table
						columns={TabColumns}
						rowKey={record => record.id}
						dataSource={customizedDetail?.infoVO}
						pagination={false}
					></Table>
				</div>
			) : (
				<></>
			)}
			<FormDatas columns={cusColumns} datas={customizedDetail} />
		</Modal>
	)
}
