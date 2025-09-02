import { ReactNode } from '@shared/deps/react'
import { Button, ButtonProps, Modal, ModalProps, Table } from '@shared/deps/antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import modules from './index.module.scss'
import React from '@shared/deps/react'
import OverLine from '@/components/overLine'
import { ColumnsType } from '@shared/deps/antd'

// 用于接口返回错误时候的各类弹窗，包括普通，表格，普通列项
interface iButtonType extends ButtonProps {
	showLoading?: boolean
	show?: boolean
	key?: string | number
}
type TableType = {
	[key: string]: any
}
export type ModuleProps = {
	okButtonProps?: iButtonType
	closeButtonProps?: iButtonType
	onOk?: () => void
	loading?: boolean
	tips?: boolean
	contTxt?: { title?: string; txt?: string | JSX.Element; warn?: string; list?: any[]; columns?: ColumnsType<TableType> }
	onCancel?: () => void
	footer?: JSX.Element[] | iButtonType[]
} & ModalProps
export type ModalState = {
	title: string
	open: boolean
	loading: boolean
	// children: JSX.Element
	tips?: boolean
} & ModuleProps
export default ({ className, footer, loading, onCancel, contTxt, tips, onOk, ...props }: ModuleProps) => {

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
			width={500}
			className={`${modules.myModal}   ${className ? ' ' + className : ''}`}
			closable={false}
			footer={
				footer ? (
					formatFooter
				) : (
					<>
						{props.closeButtonProps?.show !== false && (
							<Button type="primary" ghost onClick={onCancel} {...props.closeButtonProps}>
								{props.closeButtonProps?.value || '取消'}
							</Button>
						)}
						{props.okButtonProps?.show !== false && (
							<Button type="primary" loading={loading} onClick={onOk} {...props.okButtonProps}>
								{props.okButtonProps?.value || '确定'}
							</Button>
						)}
					</>
				)
			}
			onCancel={onCancel}
			onOk={onOk}
			{...props}
		>
			{tips ? (
				<div className={modules['warn-tips']}>
					<ExclamationCircleOutlined style={{ marginRight: '5px' }} />
					商品授权将关系用户【商品中心】【商城管理】【投放管理】【价格管理】的商品范围
				</div>
			) : (
				<></>
			)}
			<div className={modules['tips-cont']}>
				<div style={{ paddingLeft: '25px' }}>
					{contTxt?.title && <p style={{ color: '#333', fontSize: '15px', fontWeight: 'bold', paddingBottom: '8px' }}>
						{contTxt?.title}
					</p>}
					{contTxt?.txt && <p style={{ color: '#333', fontSize: '14px', paddingBottom: '8px' }}>{contTxt?.txt}</p>}
				</div>
				{contTxt?.warn ? (
					<p style={{ color: '#FF5F67', fontSize: '14px' }}>
						<ExclamationCircleOutlined style={{ marginRight: '5px' }} /> {contTxt.warn}
					</p>
				) : (
					<></>
				)}
				{contTxt?.list && !contTxt?.columns ? (
					<div className={modules['data-list']}>
						{contTxt?.list.map((item, index) => (
							<li key={index}>
								<OverLine autoWidth overLine={1}>
									{item.name}
								</OverLine>
							</li>
						))}
					</div>
				) : (
					<></>
				)}
				{contTxt?.columns ? (
					<Table rowKey={record => JSON.stringify(record)} dataSource={contTxt?.list} columns={contTxt?.columns} pagination={false}></Table>
				) : (
					<></>
				)}
			</div>
		</Modal>
	)
}
