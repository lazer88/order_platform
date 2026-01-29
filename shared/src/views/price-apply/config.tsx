import { Item, todoTaskType } from '../../../../packages/oms/src/views/finance/price-apply/components/interface'
import dayjs from "dayjs"
import { FilterProps } from './interface'
import { isNumber } from '@shared/deps/lodash'
import { message } from 'antd'

// 导出价格清单列表
export const exportFlie = (selectedRows: any[], todoTask: todoTaskType, dict: Record<string, any>, detail: { priceCode: string }) => {
	const TableHead: Record<string, string> = {
		index: '序号',
		commodityModel: '商品型号',
		commodityCode: '商品编码',
		reviewNum: '评审单号',
		unitModel: '机组型号',
		deviceNum: '设备编号',
		unit: '单位',
		attribute: '是否标品',
		consultCode: '询价单号',
		applicationQuantity: '申请数量',
	}
	todoTask.visibleFieldTags?.includes('purchasePrice') ? TableHead.purchasePrice = '采购价(元)' : null;
	todoTask.visibleFieldTags?.includes('applicationUnitPrice') ? TableHead.applicationUnitPrice = '申请单价(元)' : null;
	todoTask.visibleFieldTags?.includes('adjustPrice') ? TableHead.adjustPrice = '调整单价(元)' : null;
	const rowlist: Record<string, string | number>[] = []
	selectedRows?.map((item, index: number) => {
		const list: Record<string, string | number> = {
			index: index + 1,
			commodityModel: item.commodityModel ?? '',
			commodityCode: item.commodityCode ?? '',
			reviewNum: item.reviewNum ?? '',
			unitModel: item.unitModel ?? '',
			deviceNum: item.deviceNum ?? '',
			unit: item.unit ?? '',
			attribute: item.attribute ? dict?.commodity_attribute[item.attribute] : '',
			consultCode: item.consultCode ?? '',
			applicationQuantity: item.applicationQuantity ?? '',
		}
		todoTask.visibleFieldTags?.includes('purchasePrice') ? list.j = item.purchasePrice : null;
		todoTask.visibleFieldTags?.includes('applicationUnitPrice') ? list.k = item.applicationUnitPrice : null;
		todoTask.visibleFieldTags?.includes('adjustPrice') ? list.l = item.adjustPrice : null;
		rowlist.push(list)
	})
	const href = [
		TableHead,
		...rowlist
	].map((obj: Record<string, string | number>) => {
		// 表头->整表
		return Object.values(obj).join('\t') // tab键
	}).join('\n') // 换行
	const a = document.createElement('a') // 创建a标签
	a.href = URL.createObjectURL(new Blob([href])) // 生成文件流
	a.setAttribute('download', `【${detail.priceCode}】【二类商品】价格申请单-导出采购价-${dayjs().format('YYYY-MM-DD-HHmm')}.xlsx`) // 文件名
	document.body.appendChild(a) // 挂载
	a.click()
	a.remove()
	return new Promise<void>(resolve => {
		resolve()
	})
}
// 价格清单-筛选条件
export const priceListFormHead = (type?: number) => {
	return {
		model: {
			type: 'string',
			title: '商品型号',
			max: 100,
			widget: 'input',
			placeholder: '请输入商品型号',
			className: 'HeadForm-schema-item',
			props: {
				allowClear: true
			}
		},
		code: {
			type: 'string',
			title: '商品编码',
			max: 100,
			widget: 'input',
			placeholder: '请输入商品编码',
			className: 'HeadForm-schema-item',
			props: {
				allowClear: true
			}
		},
		codes: {
			type: 'string',
			title: '使用订单号',
			max: 100,
			widget: 'input',
			hidden: type !== 1,
			placeholder: '请输入订单号',
			className: 'HeadForm-schema-item',
			props: {
				allowClear: true
			}
		},
		usedQtys: {
			type: 'string',
			title: '可用数量',
			className: 'HeadForm-schema-item',
			// hidden: type !== 2,
			hidden: true, // 0820 暂时屏蔽
			widget: 'UsedQtys',
		},

	}
}

const checkCondition = (i: { approvedQuantity: number, applicationQuantity: number, usedQty: number }, operator: number, target: number, nature: number) => {
	const value = nature === 1
		? Number(i.approvedQuantity) - Number(i.usedQty)
		: nature === 2
			? Number(i.applicationQuantity) - Number(i.usedQty)
			: 0
	switch (operator) {
		case 1: return value > target;
		case 2: return value === target;
		case 3: return value < target;
		default: return false;
	}
}

// 价格清单-自定义筛序
export const getSubmitFilter = (props: FilterProps) => {
	const { item, params, nature = 1 } = props
	return new Promise<{ showQuery: boolean, rowList: FilterProps['item'] }>(resolve => {
		const list = item?.filter(
			i =>
				(params.model ? i.commodityModel.toLowerCase().includes(params.model.toLowerCase()) : true) &&
				(params.code ? i.commodityCode.includes(params.code) : true) &&
				(params.rule && isNumber(params.num) ? checkCondition(i, +params.rule, +params.num, nature) : true)
		)
		if (!params.code && !params.model && !params.rule && !params.num) {
			resolve({ showQuery: false, rowList: [] })
		} else {
			resolve({ showQuery: true, rowList: list, })
		}
	})
}

export const downloadLargeFile = (props: { fileUrl: string; fileName: string, chunkSize?: number }) => {
	return new Promise<Partial<{}>>(async (resolve, reject) => {
		if (!props.fileUrl || !props.fileName) return reject('下载文件参数错误',);
		const { fileUrl, fileName, chunkSize = 10 } = props;
		const fileChunkSize = chunkSize * 1024 * 1024
		try {
			// 1. 获取文件总大小
			const headResponse = await fetch(fileUrl, { method: 'HEAD' });
			const contentLength = headResponse.headers.get('Content-Length')

			const totalSize = parseInt(contentLength || '0', 10);
			if (!contentLength || isNaN(totalSize) || totalSize <= 0) {
				message.error('文件下载失败: 无法获取文件大小')
				reject('文件下载失败: 无法获取文件大小')
			}

			const totalChunks = Math.ceil(totalSize / fileChunkSize);

			const chunks: Blob[] = [];
			// 2. 循环下载每一个分片
			for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
				const start = chunkIndex * fileChunkSize;
				const end = Math.min(start + fileChunkSize - 1, totalSize - 1);

				const response = await fetch(fileUrl, {
					headers: { Range: `bytes=${start}-${end}` }, // 指定分片范围[citation:6]
				});

				if (!response.ok) {
					message.error('文件下载失败')
					reject('文件下载失败')
				};

				const chunkBlob = await response.blob();
				chunks.push(chunkBlob);

				// 3. 更新下载进度
				console.log(` ~~ status: downloading; overallProgress : ${Math.round(((chunkIndex + 1) / totalChunks) * 100)}%; downloadedChunks: ${chunkIndex + 1}/${totalChunks}`)
			}

			// 4. 所有分片下载完成，开始合并
			const fullBlob = new Blob(chunks);
			const downloadUrl = window.URL.createObjectURL(fullBlob);

			// 5. 触发下载
			const link = document.createElement('a');
			link.href = downloadUrl;
			link.download = fileName;
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
			window.URL.revokeObjectURL(downloadUrl);
			message.success('文件下载完成')
			resolve('文件下载完成')
			setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 3000); // 释放URL对象
		} catch (error) {
			message.error('文件下载失败')
			reject('文件下载失败')
		}
	})
};


export const tabColumnsResultToShoose = [
	{
		title: '商品型号',
		dataIndex: 'commodityModel',
		render: (text: string) => (text ? text : '--')
	},
	{
		title: '商品编号',
		dataIndex: 'commodityCode',
		render: (text: string) => (text ? text : '--')
	},
	{
		title: '生产用编码',
		dataIndex: 'productionCode',
		render: (text: string) => (text ? text : '--')
	},
	{
		title: '失败原因',
		dataIndex: 'failReason',
		render: (text: string) => (text ? text : '--')
	}
]
