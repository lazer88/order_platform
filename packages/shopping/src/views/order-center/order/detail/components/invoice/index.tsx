import React, { useEffect, useState } from '@shared/deps/react'
import { FormDatas, FormDatasColumns } from '../common'
import { getOppColumns } from './const'
import { getDictDetails } from '@/utils/common'
import { getOrderInvoiceInfo } from '@/api/order/detail'
import { ObjectMapStructure } from '@/utils/dict.handler'
type props = {
	id: number
}
const dict = await getDictDetails(`finance_invoice_type,`, false, ObjectMapStructure)
export default function index(props: props) {
	const [invoiceData, setInvoiceData] = useState({})
	useEffect(() => {
		getInvoice()
	}, [])
	const getInvoice = async () => {
		let res: any = await getOrderInvoiceInfo(props?.id)
		console.log(res)
		setInvoiceData(res.data)
	}
	return (
		<div>
			<FormDatas columns={getOppColumns(dict)} datas={invoiceData} />
		</div>
	)
}
