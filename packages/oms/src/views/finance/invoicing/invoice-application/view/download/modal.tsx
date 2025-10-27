import { parseOfdDocument, renderOfd } from '@orez/ofd.js'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Divider, message, Modal, ModalProps, Space, Spin } from '@shared/deps/antd'
import React, { ReactNode, useEffect } from '@shared/deps/react'
import { getInvoiceFile, getInvoiceFiles } from './utils'
import { FILE_TYPE_MAP } from './config'
import InvoiceXml from './invoice.xml'

interface FCP extends ModalProps {
	id: number
}

interface State {
	loading: boolean
	files: number[]
	content: ReactNode
}

const Index: React.FC<Partial<FCP>> = props => {
	const [state, setState] = useSetState<Partial<State>>({ loading: false, files: [] })

	const onDowload = useMemoizedFn((type: number) => {
		getInvoiceFile(props.id, type).then(file => {
			const url = URL.createObjectURL(file)
			const a = document.createElement('a')
			a.href = url
			a.download = file.name
			a.click()
			message.success('发票下载成功')
		})
	})

	const init = () => {
		if (props.open) {
			setState({ loading: true, files: [], content: null })
			getInvoiceFiles(props.id).then(files => {
				const [type] = files ?? []
				if (files?.length) {
					getInvoiceFile(props.id, type)
						.then(file => {
							if (file.type === 'application/pdf') {
								const embed = document.createElement('embed')
								embed.title = file.name
								embed.type = 'application/pdf'
								embed.width = '100%'
								embed.height = '600'
								embed.src = URL.createObjectURL(file)
								const content = (
									<div
										dangerouslySetInnerHTML={{ __html: embed.outerHTML }}
										style={{ flex: 'auto' }}
									/>
								)
								setState({ content })
							} else if (file.type === 'application/ofd') {
								parseOfdDocument({
									ofd: file,
									success: data => {
										const [firstOfdData] = data
										const [div] = renderOfd(846, firstOfdData)
										const content = (
											<div
												dangerouslySetInnerHTML={{ __html: div.outerHTML }}
												style={{ flex: 'auto' }}
											/>
										)
										setState({ content })
									}
								})
							} else if (file.type === 'application/xml') {
								setState({ content: <InvoiceXml xml={file} /> })
							}
						})
						.finally(() => {
							setState({ loading: false, files })
						})
				} else {
					message.error('暂无发票可以下载')
					setState({ loading: false })
				}
			})
		}
	}

	useEffect(init, [props.open])

	return (
		<Modal
			title="发票下载"
			open={props.open}
			width={1000}
			onCancel={props.onCancel}
			okButtonProps={{ hidden: true }}
		>
			<Spin spinning={state.loading}>
				<div style={{ display: 'flex', alignItems: 'start' }}>
					<Space direction="vertical">
						{state.files?.map((type, index) => {
							return (
								<Button
									type="primary"
									key={index}
									style={{ width: '100%' }}
									onClick={() => onDowload(type)}
								>
									{FILE_TYPE_MAP[type]}下载
								</Button>
							)
						})}
					</Space>
					<Divider type="vertical" style={{ height: 600, margin: '0 16px' }} />
					{state.content}
				</div>
			</Spin>
		</Modal>
	)
}

export default Index
