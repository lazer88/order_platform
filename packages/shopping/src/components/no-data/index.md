### 组件简述

| category   | type     | title        | subtitle               |
| ---------- | -------- | ------------ | ---------------------- |
| Components | 业务组件  | NoData        | 无数据页面展示 |

### 何时使用

当当前页面无数据时，需要展示无数据页面时使用

### 代码示例

```tsx
import React from '@shared/deps/react'
import NoData from '@/components/no-data'

const Index: React.FC = () => {
	return (
		<>
			<NoData label />
		</>
	)
}

export default Index
```
### API

| 参数               | 说明           | 类型                  | 默认值          | 版本 |
| ------------------ | -------------- | --------------------- | --------------- | ---- |
| label              | 无数据页面文案展示（默认暂无数据）   | `string`           | -               |

