### 组件简述

| category   | type     | title        | subtitle               |
| ---------- | -------- | ------------ | ---------------------- |
| Components | 业务组件  | NoPer        | 无权限页面展示 |

### 何时使用

当无权限时，需要展示无权限页面时使用

### 代码示例

```tsx
import React from '@shared/deps/react'
import Noper from '@/components/no-permission'

const Index: React.FC = () => {
	return (
		<>
			<Noper />
		</>
	)
}

export default Index
```

