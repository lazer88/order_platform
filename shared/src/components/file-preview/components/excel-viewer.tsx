import React, { useEffect } from '@shared/deps/react'
import { FCP as BaseFCP } from '../interface'
import Spreadsheet from 'x-data-spreadsheet'
import 'x-data-spreadsheet/dist/locale/zh-cn'
import { XLSX } from '@shared/deps'
interface FCP extends BaseFCP {
	data: Blob
	container: React.RefObject<HTMLDivElement>
}

/**
 * Excel 预览：使用 xlsx-preview 库渲染 xlsx 文件（支持图片）
 * xlsx-preview 内部使用 exceljs，支持图片、合并单元格、样式等
 */
const ExcelViewer: React.FC<FCP> = props => {
	const { data, container } = props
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
	useEffect(() => {
		if (!data || !container.current) return

		const el = container.current
        el.innerHTML = ''
        const reader = new FileReader()
        const blob = new Blob([data])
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
            const sheet = new Spreadsheet(container.current as HTMLElement, {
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
        reader.readAsArrayBuffer(blob)
		return () => {
			el.style.cssText = ''
		}
	}, [data])

	return null
}

export default React.memo(ExcelViewer)
