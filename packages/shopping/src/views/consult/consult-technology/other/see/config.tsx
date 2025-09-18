import {  downloadFileFromUrl, showFileStringByLength, showStringByLength, toPrice } from '@/utils/common'
import { DownloadOutlined } from '@ant-design/icons'
import { getShowByValue } from '../../product-selection/config'

export const productColumns =() => {
	return [
		{
			value: 'categoryName',
			label: '产品系列：',
			span: 12,
			render: (text: string) => <>{showStringByLength(text, 16)}</>
		},
		{
			value: 'mode',
			label: '产品机型：',
			span: 12,
		},
		
	]
}
// const getShowByValue = (value: string) => {
// 	let arr: any = []
// 	if (value?.length > 0) {
// 		arr = JSON.parse(value)
// 	}
// 	return arr?.[0]?.fileName ? (
// 		<span style={{ backgroundColor: '#f5f4fb', padding: '2px 6px' }}>
// 			<span
// 				style={{ marginLeft: ' 6px', color: '#503fa6' }}
// 				onClick={() => arr && downloadFileFromUrl(arr?.[0].fileUrl, arr?.[0].fileName || '')}
// 			>
// 				{arr?.[0]?.fileName}
// 				<DownloadOutlined />
// 			</span>
// 		</span>
// 	) : (
// 		'/'
// 	)
// }
export const consultColumns =() => {
	return [
		{
			value: 'technologyFile',
			label: '技术文件：',
			span: 24,
			render: (value: string) => getShowByValue(value)
		},
		{
			value: 'technologyRequirement',
			label: '技术要求：',
			span: 24,
		},
		
	]
}
export const answerColumns =() => {
	return [
		{
			value: 'replyContent',
			label: '商经部答复内容：',
			span: 24,
		},
		{
			value: 'file',
			label: '附件：',
			span: 24,
			render: (value: string) => getShowByValue(value)
		},
		
	]
}