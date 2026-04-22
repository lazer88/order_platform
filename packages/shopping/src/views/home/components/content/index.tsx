import { StarOutlined } from '@ant-design/icons'
import { Table, Form, InputNumber, Input, Typography, Button } from '@shared/deps/antd'
import ListTable from '@/views/shopping-cart/components/list-table'
import { useEffect } from '@shared/deps/react'
import { getDictDetails } from '@/utils/common'
import { getCartDetail } from '@/api/shopping-cart/index'
import Card from '@/components/card'
import SearchList from '../search-list'
import MonthlyPlace from '../monthly-place'
import WpOrder from '../wp-order'
import Template from '@/components/template'

export default ({ params, tabValue }: { params: object; tabValue: string }) => {
	return (
		<Template open={['2', '6', '9', '10'].includes(tabValue)}>
			<div className="commodity-list">
				<div className="contenter">
					{tabValue == '2' && <SearchList params={params} />}
					{tabValue == '6' && <MonthlyPlace params={params} />}
					{tabValue == '9' && <SearchList params={params} type={3} />}
					{tabValue == '10' && <WpOrder params={params} />}
				</div>
			</div>
		</Template>
	)
}
