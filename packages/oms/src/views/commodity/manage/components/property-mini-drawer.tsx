import HeaderForm from "@/components/header-form"
import { showStringByLength } from "@/utils/common"
import { ColumnsType, Table} from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { useEffect, useState } from '@shared/deps/react'
import CompDrawer from '@/components/drawer-view'
import { getCommodityPropertyPage } from "@/api/commodity"
import { useBoolean } from '@shared/deps/ahooks'
// 属性
interface Property {
	id: number // 主键
	name: string // 属性名称
	productLine: number // 产品线
	type: number // 属性类型
	itemList: {
		id: number // 主键
		value: string // 属性值
	}[]
}

// 属性表格
interface TableData {
	current: number
	pages: number
	size: number
	total: number
	records: Property[]
}
interface Props {
	open: boolean
	code: string
	onClose: Function
	onSubmit: (e: Property[]) => void
	selectProperty: Property[]
}
function to<T, U = Error>(promise: Promise<T>, errorExt?: object): Promise<[U, undefined] | [null, T]> {
	return promise
		.then<[null, T]>((data: T) => [null, data])
		.catch<[U, undefined]>((err: U) => {
			if (errorExt) {
				const parsedError = Object.assign({}, err, errorExt)
				return [parsedError, undefined]
			}
			return [err, undefined]
		})
}
export default ({ open, code, onClose, onSubmit, selectProperty }: Props) => {
	
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
    const [selectedRows, setSelectedRows] = useState<Property[]>([])
	// 商品属性表格数据
	const [tableData, setTableData] = useState<TableData>()
	// 添加属性表格loading
	const [tableLoading, { setTrue: setLoading, setFalse: hiddenLoading }] = useBoolean(false)
	// 商品属性表格搜索参数
	const [tableSearchParams, setTableSearchParams] = useState<{
		commodityId: number
		nameAllLike: string
		page: number
		size: number
	}>({
		page: 1,
		size: 10,
		nameAllLike: '',
		commodityId: Number(code)
	})

	// 根据商品id获取已选属性分页
	const _getCommodityPropertyPage = async () => {
		setLoading()
		const [err, res] = await to<{ data: TableData }>(getCommodityPropertyPage(tableSearchParams))
		hiddenLoading()
		if (err) return
		const { data } = res
		setTableData(data)
    }
    
	useEffect(() => {
		_getCommodityPropertyPage()
    }, [tableSearchParams])
    
	const pagination = {
		showQuickJumper: true,
		showSizeChanger: true,
		pageSize: tableData?.size,
		current: tableData?.current,
		total: tableData?.total,
		showTotal: () => `共 ${tableData?.total} 条记录`,
		pageSizeOptions: [10, 20, 30, 50, 100],
		onChange: (page: number, size: number) => {
			setTableSearchParams({
				...tableSearchParams,
				page,
				size
			})
		}
    }
    
	const rowSelection = {
		type: 'checkbox' as 'checkbox',
		selectedRowKeys: selectedRowKeys,
		onChange: (selectedRowKeys: React.Key[], selectedRows: Property[]) => {
			console.log('selectedRowKeys', selectedRowKeys)
			console.log('selectedRows', selectedRows)
			setSelectedRowKeys(selectedRowKeys)
			setSelectedRows(selectedRows) 
		}
	}

	const handleClose = () => {
		onClose()
    }
    const handleReset = () => {
		setTableSearchParams({
			commodityId: Number(code),
			nameAllLike: '',
			page: 1,
			size: 10
        })
        setSelectedRowKeys([])
		setSelectedRows([]) 
	}
	const footer = [
		{
			label: '取消',
			onClick: handleClose,
			type: 'default' as 'default'
		},
		{
			label: '确定',
			onClick: () => {
				console.log(selectedRows)
				const filterArr = selectProperty.filter(item => !selectedRows.some(i => i.id === item.id))
				const concatArr = filterArr.concat(selectedRows)
				console.log('filterArr', filterArr, 'concatArr', concatArr)
				onSubmit(concatArr)
				handleClose()
			},
			type: 'primary' as 'primary'
		}
	]
	const schema: Schema = {
		nameAllLike: {
			title: '属性名称',
			type: 'string',
			placeholder: '请输入',
			cellSpan: 2
		}
	}
	const columns: ColumnsType<Property> = [
		{
			title: '序号',
			render: (text, record, index) => <>{index + 1}</>
		},
		{
			title: '属性名称',
			dataIndex: 'name'
		},
		{
			title: '属性值',
			dataIndex: 'itemList',
			render: (text: { id: number; value: string }[]) => {
				const list = text.map(item => item.value)
				return <div>{showStringByLength(list.join(','), 20)}</div>
			}
		}
	]
	return (
		<CompDrawer footer={footer} title="添加属性" open={open} onClose={handleClose}>
			<HeaderForm
				schema={schema}
				submit={(e: { nameAllLike: string }) => {
					setTableSearchParams({
						nameAllLike: e.nameAllLike,
						page: 1,
						size: 10,
						commodityId: Number(code)
					})
				}}
				reset={handleReset}
				hasDivider={false}
			/>
			<Table
				loading={tableLoading}
				columns={columns}
				rowSelection={rowSelection}
				pagination={pagination}
				rowKey={record => record.id}
				dataSource={tableData?.records}
			/>
		</CompDrawer>
	)
}