import { WidgetProps } from '@/components/form-render'
import InlineUpload from '@/components/form-render/components/inline-upload'
import { Button, message, Popover, Space } from '@shared/deps/antd'
import { FC, useEffect, useMemo, useRef } from '@shared/deps/react'
import { getPriceTemplate } from '@/api/finance/price-list'
import { downloadFileFromUrl } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { IMPORT_TEMPLATE_FILE_NAME } from '../config'
import { UploadOutlined, CloseOutlined, DownloadOutlined } from '@ant-design/icons'
import module from './upload-price.module.scss'
import { useMemoizedFn } from '@shared/deps/ahooks'

// interface states {
// 	key: number
// 	data: any
// 	loading: boolean
// 	maxFileSize: number
// 	file?: any
// 	list: {
// 		name: string
// 		size: number
// 	}[]
// }

interface IProps extends Omit<WidgetProps, 'value'> {
	value?: {
		name: string
		size: number
	}[]
	accept?: string
	singleMaxSize: number
	singleDocumentMaxSize: number
	allMaxSize: number
	maxNum: number
	multiple?: boolean
	downloadFileFromID?: Function
	importType: number
}

const UploadPrice: FC<IProps> = props => {
	const { importType, addons, accept, value, onChange } = props
	const specifyTypeValue = addons.dependValues[0]
	const inputRef: any = useRef()

	//  下载模板
	const getTemplate = useMemoizedFn(() => {
		const type = importType ? importType : specifyTypeValue
		getPriceTemplate(type).then(({ data }) => {
			const nowDate = dayjs().format('YYYY-MM-DD')
			const fileName = IMPORT_TEMPLATE_FILE_NAME[type] + `导入模板-${nowDate}.xlsx`
			downloadFileFromUrl(data, fileName)
		})
	})

	const onChangeFile = (e: any) => {
		const { files } = e.target
		onChange([files[0]])
	}

	const delFile = () => {
		onChange([])
		inputRef.current.value = ''
	}

	const File = ({ del, name, fileNameHead }: { name: string; del: Function; fileNameHead?: number }) => {
		const fileNameLength = fileNameHead ?? 12
		const getfileNameHead = (i: string) => {
			const name = i ?? ''
			const newName = [name.slice(0, name.lastIndexOf('.')), name.slice(name.lastIndexOf('.'))]
			if (newName[0].length > fileNameLength) {
				const customName =
					newName[0].length > fileNameLength
						? `...${newName[0].slice(newName[0].length - fileNameLength)}${newName[1]}`
						: newName[0]
				return (
					<Popover content={i} placement="topLeft">
						<span className="fila-name">{customName}</span>
					</Popover>
				)
			} else {
				return i
			}
		}
		return (
			<div className={module['file-page']}>
				{getfileNameHead(name)}
				<div className="btn-page">
					<CloseOutlined style={{ fontSize: '12px', color: '#666' }} onClick={() => del()} />
				</div>
			</div>
		)
	}
	return (
		<div className={module['layout']}>
			<div className={module['upload']}>
				<input type="file" ref={inputRef} accept={accept} onChange={onChangeFile} style={{ display: 'none' }} />
				<div className={module['upload-input']}>
					{value?.length ? (
						value?.map(({ name }: { name: string }, index: number) => {
							return (
								<li key={index}>
									<File name={name} del={delFile} />
								</li>
							)
						})
					) : (
						<div className={module['upload-action']} onClick={() => inputRef.current.click()}>
							<UploadOutlined style={{ fontSize: '18px', color: '#999', marginRight: 8 }} />
							<span style={{ color: '#503fa6' }}>上传文件</span>
							{/* <Typography.Text type="secondary">支持：{accept}</Typography.Text> */}
						</div>
					)}
				</div>
			</div>
			<Button
				style={{ marginLeft: 8 }}
				type="primary"
				ghost
				disabled={!(importType || specifyTypeValue)}
				onClick={getTemplate}
			>
				<DownloadOutlined />
				下载模板
			</Button>
		</div>
	)
}

export default UploadPrice
