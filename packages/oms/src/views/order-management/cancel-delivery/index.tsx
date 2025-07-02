import TableRender, { TableRefProps } from '@/components/table-render'
import { FC, useRef } from 'react'
import { getSearchSchema, getTableColumns } from './config'
import { useMemoizedFn } from 'ahooks'
import { ITableData } from './interface'

const Index: FC = () => {
	const tableForm = useRef<TableRefProps>(null)

	const onRequest = useMemoizedFn(async (formData: any) => {
		return new Promise<{ records: Partial<ITableData>[]; total: number }>((resolve, reject) => {
			console.log(formData)
			resolve({ records: [], total: 0 })
		})
	})

	return (
		<TableRender
			ref={tableForm}
			query={{ properties: getSearchSchema() }}
			columns={getTableColumns()}
			scroll={{ x: 1830, y: 500 }}
			onRequest={onRequest}
			rowKey={'id'}
		/>
	)
}

export default Index
