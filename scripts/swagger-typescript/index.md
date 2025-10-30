# swagger-ts 生成器

### 使用方法

1. 首先在 scripts/swagger-typescript/目录下增加配置文件 data.json
   具体参考 example.json 配置
   目录名称为 api 下的名称，如 src/api/clue/clue-details 中添加，则只需要填写 clue/clue-details，ts 文件会生成在对应的 interface 下同配置的目录文件中
   json 示例：
   key: 是创建的目录名称，value 是链接地址的数组

```
{
    [需要创建api的目录名称]: [链接地址，链接地址，链接地址]
}
```

2. 运行 generate-api.js
3. 创建完成后会在 api 下创建对应的文件，ts 会在 interface 下创建对应的文件

### 注 ⚠️：

-   生成完成后需要检查文件名称是否符合，ts 文件是否生成一致
-   每次都会直接在最下方插入新的 api 和 ts，所以有新的地址，需要把旧的去掉再进行生成
