### 文本超出容器自适应显示省略号组件

| category   | type     | title    | subtitle       |
| ---------- | -------- | -------- | -------------- |
| Components | 基础组件 | OverLine | 根据自适应宽度显示省略号 |

### API

| 参数           | 说明                   | 类型                |      | 默认值 | 版本 |
| -------------- | ---------------------- | ------------------- | ---- | ------ | ---- |
| children       | 文字内容          | `string` |`JSX.Element` | -    |        ||
| overLine   | 控制超出多少行显示tips   | `number`    | -    | 2 ||
| tipClass | Tooltip组件overlayClassName的传参 | `string`            | -    |       ||
| TxtWidth | 自定义内容宽度(超出改数字显示tips和省略号) | `string`           | -    |        ||
| placement | Tooltip组件的显示方向 | `TooltipPlacement` | -    |        ||
| wrapSign | tips的文本如果需要换行显示，可根据该参数控制分隔显示 | `string`            | -    |        ||
| textAlign | 文字位置在容器的位置，css样式textAlign的值 | `textAlign` | -    |        ||
| autoWidth | 当使用该组件的父容器没有设置宽度，可以使用该属性，可用来实现标签排列，标签宽度跟随文字变化，超过最大父容器宽度显示省略号 | `boolean` |  | ||

### 

### 使用示例

```tsx
import React, { useState } from '@shared/deps/react'
import OverLine from '@/components/overLine'

const Index: React.FC = () => {
	return (
        <OverLine overLine={1}>测试文字测试文字</OverLine>
	)
}
```

