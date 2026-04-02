import { message } from '@shared/deps/antd'
import { renderAsync } from '@shared/deps/docx-preview'
import React, { createRef } from '@shared/deps/react'
import Spreadsheet from 'x-data-spreadsheet'
import 'x-data-spreadsheet/dist/locale/zh-cn'
import { XLSX } from '@shared/deps'

const x_spreadsheet = window.x_spreadsheet as any
x_spreadsheet.locale('zh-cn')

const files: Record<string, File> = {}

const getFileDataForUrl = (url: string = '', name: string = `file.${Date.now()}`) => {
	return new Promise<File>((resolve, reject) => {
		if (files[url]) {
			resolve(files[url])
		} else {
			const xhr = new XMLHttpRequest()
			xhr.open('GET', url)
			xhr.send()
			xhr.responseType = 'blob'
			xhr.onload = () => {
				const NAME_TYPE = name.replace(/.*\./, '')
				const file = new File([xhr.response], name, { type: `application/${NAME_TYPE}` })
				files[url] = file
				resolve(files[url])
			}
			xhr.onerror = () => {
				reject()
			}
		}
	})
}

const convertToSpreadsheetData = (data: string[][]) => {
	return data?.reduce<Record<string, { cells: Record<string, { text: string }> }>>((page, row, index) => {
		page[index] = {
			cells: row?.reduce<Record<string, { text: string }>>((cell, item, index) => {
				cell[index] = { text: String(item) }
				return cell
			}, {})
		}
		return page
	}, {})
}

const fileToHtml = (file: File) => {
	const { type, name } = file
	return new Promise<React.ReactNode>((resolve, reject) => {
		const reader = new FileReader()
		const previewRef = createRef<HTMLDivElement>()
		const content = <div ref={previewRef} />
		if (/pdf/.test(type)) {
			const embed = (
				<embed
					title={name}
					type="application/pdf"
					width={'100%'}
					height={Math.max(600, window.innerHeight - 128)}
					src={URL.createObjectURL(file)}
				/>
			)
			resolve(embed)
		} else if (/doc|docx/.test(type)) {
			reader.onload = e => {
				const buffer = e.target?.result
				renderAsync(buffer, previewRef.current as HTMLElement)
			}
			reader.readAsArrayBuffer(file)
			resolve(content)
		} else if (/xls|xlsx/.test(type)) {
			reader.onload = e => {
				// 读取文件内容
				const buffer = e.target?.result as ArrayBufferLike
				const arrayBuffer = new Uint8Array(buffer)
				const workbook = XLSX.read(arrayBuffer, { type: 'array' })

				// 将表格数据转换为 JSON
				const jsonData = workbook.SheetNames.map(name => {
					const worksheet = workbook.Sheets[name]
					const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]
					// 转换为 x-data-spreadsheet 的格式
					const rows = data.map(row => {
						return row.map(cell => (cell !== undefined ? cell : ''))
					})
					return { name, rows: convertToSpreadsheetData(rows) }
				})

				// 加载数据到 x-data-spreadsheet
				const sheet = new Spreadsheet(previewRef.current as HTMLElement, {
					mode: 'read',
					showToolbar: false,
					showContextmenu: false,
					view: {
						height: () => document.documentElement.clientHeight - 123,
						width: () => 1440 - 64
					}
				})
				sheet.loadData(jsonData)
				// Spreadsheet.locale('zh-cn', zhCN)
				// console.log(Spreadsheet.locale, zhCN)
			}
			reader.readAsArrayBuffer(file)
			resolve(content)
		}
	})
}
const onDownload = async (url: string = '', name: string = '') => {
	try {
		const a = document.createElement('a')
		const response = await fetch(url) // 内容转变成blob地址
		const blob = await response.blob() // 创建隐藏的可下载链接
		a.href = URL.createObjectURL(blob)
		a.download = name ?? ''
		document.body.appendChild(a)
		a.click()
		a.addEventListener('click', () => {
			URL.revokeObjectURL(a.href) // 释放URL 对象
			a.remove()
		})
	} catch (e) {
		message.error('下载失败')
	}
}
export { getFileDataForUrl, fileToHtml, onDownload }
