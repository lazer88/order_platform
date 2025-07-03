import { Divider, Tag } from '@shared/deps/antd'
import { NonStandardDetail } from '../types'
import { colorConf } from "../config";
const DetailHeader = ({ detail, options }: { detail: NonStandardDetail; options: any[] }) => {
	return (
		<>
			<div className="flex">
				状态
				<Tag
					color={colorConf.get(options?.find(i => i.value == detail?.status)?.label)}
					style={{ marginLeft: 12 }}
				>
					{options?.find(i => i.value == detail?.status)?.label}
				</Tag>
			</div>
			<div className="flex" style={{ marginTop: 12 }}>
				{detail?.categoryList.map(i => (
					<Tag key={i.id} color="#f7f5fa" style={{ color: '#333', fontWeight: 400, margin: '0 16px 8px 0' }}>
						{i.pathName}
					</Tag>
				))}
			</div>
			<Divider />
		</>
	)
}

export default DetailHeader