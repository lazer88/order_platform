import React, { useEffect, useState } from '@shared/deps/react'
import { Button, message, Space } from '@shared/deps/antd'
import { exportSummitFile, exportSummitFile618 } from '@/api/invitation-to-map'
import dayjs from '@shared/deps/dayjs'
import { useDebounceFn } from '@shared/deps/ahooks'

enum PRIZE_TYPE {
	HOME = 1, // 家装节
	SHOPPING_EVENT = 2 // 618
}

const typeMap = {
	[PRIZE_TYPE.HOME]: {
        key: PRIZE_TYPE.HOME,
		title: '家装节',
		api: exportSummitFile
	},
	[PRIZE_TYPE.SHOPPING_EVENT]: {
        key: PRIZE_TYPE.SHOPPING_EVENT,
		title: '618活动',
		api: exportSummitFile618
	}
}

const ExportFile: React.FC = () => {
	const [loading, setLoading] = useState(false)

	const { run: handleExport } = useDebounceFn(
		async (key: PRIZE_TYPE) => {
			setLoading(true)
			try {
                const api = typeMap[key].api
				const res = await api()
				if (res.data) {
					const url = URL.createObjectURL(res.data)
					const a = document.createElement('a')
					a.href = url
					a.download = `${typeMap[key].title}-2025夏季嗨购节活动表_${dayjs().format('YYYY-MM-DD')}.xlsx`
					a.click()
				}
			} catch (error: any) {
				message.error(`导出发生错误、请联系管理员`)
			} finally {
				setLoading(false)
			}
		},
		{
			wait: 300
		}
	)

	useEffect(() => {
		const currentUrl = window.location.href
		if (!currentUrl.includes('to=')) {
			const newUrl = `${currentUrl}?to=/invitation-to-map/export-file`
			window.history.replaceState(null, '', newUrl)
		}
	}, [])

	return (
		<Space>
			{Object.values(typeMap).map(i => {
				return (
					<Button key={i.title} loading={loading} onClick={() => handleExport(i.key)} type="primary">
						{i.title}-导出文件
					</Button>
				)
			})}
		</Space>
	)
}

export default ExportFile
