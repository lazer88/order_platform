import React from '@shared/deps/react'
import { Popover, Tooltip } from '@shared/deps/antd'
import { DownloadOutlined, CloseOutlined } from '@ant-design/icons'
import { downloadFileFromStream } from '@/utils/common'
// import { downloadFile } from '@/api/opportunity/detail'
import modules from './fileshow.module.scss'
import axios from 'axios'
interface IFile {
	size?: number
	name: string
	src?: string
	fileId?: number
	id?: number
}
interface IShowFile {
	file?: IFile[]
	width?: string
	showNum?: number //默认一行显示几个文件
	downLoadType?: boolean
	onClick?: (value: any) => void
	extra?: string | JSX.Element // 额外显示数据
}
export default function Index(props: IShowFile) {
	console.log(props);

	const { file, width, downLoadType, showNum, onClick } = props
	// 正常文件下载
	const goDownFile = (file: IFile) => {
		console.log('file', file)

		// downLoadType 如果是true , 用单独的接口进行文件下载
		if (downLoadType) {
			dowmLoadOrther(file)
			return
		}
		console.log(props, file.id)
		if (onClick && file.id) return onClick(file)
		axios.get(file.src!, { responseType: 'blob' }).then((res: any) => {
			const blob = new Blob([res.data])
			let a = document.createElement('a')
			a.href = URL.createObjectURL(blob)
			a.download = file.name
			a.click()
			a.remove()
		})
	}
	// 保密文件流下载
	const dowmLoadOrther = async (file: IFile) => {
		console.log(file)

		// try {
		// 	let res: any = await downloadFile({ fileId: file.fileId, id: file.id }, 'blob')

		// 	downloadFileFromStream(
		// 		res.data,
		// 		res.headers['Content-disposition']
		// 			? decodeURIComponent(res.headers['Content-disposition'].split('=')[1])
		// 			: file?.name
		// 	)
		// } catch (error) {
		// 	console.log('error', error)
		// }
	}
	return file && file.length ? (
		<>
			<div className={modules.fileList} style={{ width: width }}>
				{file.slice(0, showNum ? showNum : 1).map((file: IFile, key: number) => {
					return (
						<div className={modules['fileList-item']} key={key} onClick={() => goDownFile(file)}>
							<Tooltip color="#fff" title={<span style={{ color: '#333' }}>{file.name}</span>}>
								<p>
									{file?.name?.lastIndexOf('.') === -1 ? (
										<span>{file?.name} </span>
									) : (
										<span>{file?.name?.slice(0, file?.name?.lastIndexOf('.'))}</span>
									)}
									{file?.name?.lastIndexOf('.') === -1 ? (
										<></>
									) : (
										<i>{file?.name?.slice(file?.name?.lastIndexOf('.'))}</i>
									)}
								</p>
							</Tooltip>

							<DownloadOutlined twoToneColor="#503fa6" />
						</div>
					)
				})}
				{file.slice(showNum ? showNum : 1).length > 0 ? (
					<Popover
						placement="bottomRight"
						content={
							<div className={modules.uploadNumCont}>
								{file.slice(showNum ? showNum : 1).map((file: IFile, key: number) => {
									return (
										<div key={key} onClick={() => goDownFile(file)}>
											<Tooltip
												color="#fff"
												title={<span style={{ color: '#333' }}>{file.name}</span>}
											>
												<p>
													{file?.name?.lastIndexOf('.') === -1 ? (
														<span>{file?.name} </span>
													) : (
														<span>
															{file?.name?.slice(0, file?.name?.lastIndexOf('.'))}
														</span>
													)}
													{file?.name?.lastIndexOf('.') === -1 ? (
														<></>
													) : (
														<i>{file?.name.slice(file?.name?.lastIndexOf('.'))}</i>
													)}
												</p>
											</Tooltip>

											<DownloadOutlined style={{ color: '#503fa6' }} />
										</div>
									)
								})}
							</div>
						}
					>
						<div className={modules.moreNum}>{file.slice(showNum ? showNum : 1).length}</div>
					</Popover>
				) : (
					<></>
				)}
			</div>
			{props.extra}
		</>
	) : (
		<div>无</div>
	)
}
