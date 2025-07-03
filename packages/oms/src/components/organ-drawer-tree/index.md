### 组织人员数形组件

| category   | type     | title    | subtitle       |
| ---------- | -------- | -------- | -------------- |
| Components | 业务组件 | OrganDrawerTree | 展示组织和人员的树形结构 |

### API

| 参数           | 说明                   | 类型                |      | 默认值 | 版本 |
| -------------- | ---------------------- | ------------------- | ---- | ------ | ---- |
| treeData | 展示的数据，接口返回的数据结构（可包含机构和人员） | `IOrgan[]` |- | -    |        |
| setTreeData | 当special传true时，这个必传 修改原数据 | `React.Dispatch<React.SetStateAction<IOrgan[]>>` | -    | 2 ||
| defaultSelectedKeys | 需要回显的父组件中的数据，相当于Tree组件里的        checkedKeys | `string[]`          | -    |       ||
| title | 弹窗标题 | `string`           | -    |        ||
| placeholder | 查询提示 | `string` | -    |        ||
| onClose | 关闭 | `() => void`  | -    |        ||
| getUserArr | 点击确认后的事件，用于获取机构或者人员的信息，（机构名或者人员名取label） | `(e: any) => void` | -    |        ||
| visible | 控制抽屉的显隐 | `boolean` |  | ||
| getContainer | Drawer组件的getContainer | `false`|`HTMLElement `|`() => HTMLElement` | | ||
| width | Drawer的宽度 | `string` | | ||
| checkable | tree组件是否有checkable | `boolean` | | ||
| ifGetOrg | 是否单纯选择机构或者人员 如果是机构选择，会过滤掉人员 | `boolean` | | ||
| isChildrenDrawer | 弹窗是否从父弹窗的侧边弹出 | `boolean` | | ||
| special | true->组织树一次可添加一个组织，一条组织路径只能授权一个组织（即：需对该公司已授权组织及本次已添加组织，及其所有子组织、父路径组织，置为不可选）。 | `boolean` | | ||

### 

### 使用示例

```tsx
import React, { useState } from '@shared/deps/react'
import AddTeam from '@/components/organ-drawer-tree/addTeam'

const Index: React.FC = () => {
    const [addTeamVisible,setOrgTreeData]=useState({
        open:false
    })
    const [orgTreeData,setAddTeamVisible]=useState<IOrgan[]>([])
    const defaultSelectedKeys=[]
    const getOrgArr=(e:any)=>{}
	return (
       <AddTeam
					// ref={drawerRef}
					width={400}
					checkable
					isChildrenDrawer={true}
					treeData={orgTreeData}
					setTreeData={setOrgTreeData}
					ifGetOrg={true}
					special
					title={'添加指定组织'}
					placeholder="输入组织进行查询"
					visible={addTeamVisible.open}
					defaultSelectedKeys={defaultSelectedKeys}
					getUserArr={getOrgArr}
					onClose={() => setAddTeamVisible({ open: false })}
				/>
	)
}
```

