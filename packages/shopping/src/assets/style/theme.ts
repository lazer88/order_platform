import { ThemeConfig } from '@shared/deps/antd'

const colorPrimary = '#503fa6'

const theme: ThemeConfig = {
	// cssVar: true,
	token: {
		colorPrimary,
		borderRadius: 2,
		colorInfo: colorPrimary
	},
	components: {
		Layout: {
			headerHeight: 52,
			headerBg: colorPrimary,
			headerColor: 'white'
		},
		Menu: {
			// itemSelectedBg: '#dcd8e6'
		},
		Button: {
			primaryShadow: '0 2px 0 #00000004'
		},
		Switch: {
			controlItemBgActiveHover: '#45af2e'
		},
		Select: {
			optionSelectedBg: '#e8e4f2',
			optionSelectedColor: colorPrimary
		},
		Table: {
			headerSplitColor: '',
			rowSelectedBg: '#e8e4f2',
			cellPaddingBlock: 10,
			headerColor: '#333'
		},
		Form: {
			labelColor: '#333',
		},
		Space: {
			// paddingXS: 16
		},
		Modal: {
			// 头部样式
			titleColor: '#333', // 标题颜色
			titleFontSize: 16, // 标题字体大小

			// 内容区域样式
			contentBg: '#fff' // 内容背景色

			// 页脚样式
		},
		Descriptions: {
			itemPaddingBottom: 8
		}
	}
}

export default theme
