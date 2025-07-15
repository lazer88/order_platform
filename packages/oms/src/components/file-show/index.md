### 文件显示组件

| category   | type     | title    | subtitle       |
| ---------- | -------- | -------- | -------------- |
| Components | 业务组件 | FileShow | 显示已上传文件 |

### API

| 参数           | 说明                   | 类型                |      | 默认值 | 版本 |
| -------------- | ---------------------- | ------------------- | ---- | ------ | ---- |
| file           | 文件数据               | `IFile`             | -    |        |
| width          | 宽度                   | `String`            | -    |        |
| showNum        | 控制一行显示文件数量   | `Number`            | -    | 1      |
| downLoadType   | 是否保密文件流下载     | `Boolean`           | -    |        |
| fileNameHead   | 文件名称显示文字字数   | `number`            | -    |        |
| onClick        | 点击文件名后的回调     | `(value:any)=>void` | -    |        |

### 

### 使用示例

```tsx
import React, { useState } from '@shared/deps/react'
import { downLoadFileFromID } from '@/utils/common'
import { opptyFileDownLoadV2 } from '@/api/opportunity/detail'

const Index: React.FC = () => {
    const [list,setList]=useState([])
	return (
			<FileShow
					onClick={e =>
						downLoadFileFromID({ fileIds: [e.id], fileType: 'project_file' }, e.name, opptyFileDownLoadV2)
					}
					file={list?.map(obj => {
						return {
							name: obj.fileName,
							size: 99,
							src: obj.fileUrl,
							id: obj.id
						}
					})}
				/>
	)
}
```

