import { generate } from '@ant-design/colors'

const color = generate('#503fa6')

const themeConfigToken = {
	colorPrimary: '#503fa6',
	colorLink: color?.[5],
	colorLinkHover: color?.[3],
	colorSuccess: '#45af2e',
	colorError: '#f03c3c',
	colorWarning: '#f08b2e',
	colorBorder: '#d9d9d9',
	colorBorderSecondary: '#f0f0f0'
}

export default themeConfigToken
