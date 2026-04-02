import { WidgetProps } from '@shared/deps/form-render'
import React from '@shared/deps/react'
import Template from '@/components/template'

// 敏感信息处理
// 内置的敏感信息处理函数，包括手机号、邮箱、地址、身份证号、银行卡号等。
// 额外处理可通过handler API自行处理

interface FCP extends WidgetProps {
	open: boolean
	status?: 'phoneCode' | 'emailCode' | 'address' | 'idCard' | 'bankCard'
	handler?: (value?: string, open?: boolean) => string | undefined
	customHandler?: (value?: string, open?: boolean) => string | undefined
}

const smap: Record<string, (value: any) => string | undefined> = {
	address: (value?: { region: string[]; details: string }) => `${value?.region?.join('')}****`
}

const map: Record<string, (value?: string) => string | undefined> = {
	phoneCode: (value?: string) => value?.replace(/^(.{3}).+(.{4})$/, (_, prefix, suffix) => `${prefix}****${suffix}`),
	emailCode: (value?: string) => value?.replace(/^(.+?)\@/, '****@'),
	idCard: (value?: string) => value?.replace(/^(.{6}).+(.{3})$/, (_, prefix, suffix) => `${prefix}****${suffix}`),
	bankCard: (value?: string) => value?.replace(/^(.{4}).+(.{4})$/, (_, prefix, suffix) => `${prefix}****${suffix}`)
}

const Index: React.FC<FCP> = props => {
	const { value, open = true, status, handler = map[status ?? ''] } = props
	const vmap: Record<string, string> = {
		address: `${value?.region?.join('')}${value?.details ?? ''}`
	}

	return (
		<Template open={!!value} fillers={'-'}>
			<Template open={!props.customHandler} fillers={props.customHandler?.(value, open)}>
				<Template
					open={open}
					fillers={
						<Template open={(status ?? '') in vmap} fillers={value?.toString?.()}>
							{vmap[status ?? '']}
						</Template>
					}
				>
					<Template open={(status ?? '') in smap} fillers={handler?.(value, open)}>
						{smap[status ?? '']?.(value)}
					</Template>
				</Template>
			</Template>
		</Template>
	)
}

export default Index
