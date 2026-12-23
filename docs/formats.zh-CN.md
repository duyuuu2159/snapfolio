# Snapfolio 存储、身份与评审协议

[English guide](formats.md) · [简体中文指南](../README.zh-CN.md) · [示例评审文件](../examples/fogbound-review.json)

浏览器按顺序读取本地文件。JPEG、PNG 和静态 WebP 的尺寸头最多只解析前 256 KiB。头部检查只能限制声明的尺寸，不能保证图像内容完整无损；实际解码交给浏览器。编码预览图与缩略图前会先应用方向信息，并用白色画布替换透明区域。源文件字节不会打包进 HTML。

## 文档与文件

- **编辑器：**`index.html` 加载本地脚本；也可运行 `tools/inline.cjs` 生成独立单文件。12 幅的 *Fogbound* 示例由带固定随机种子的 Canvas 图形绘制，不需要源图片或远程资源。
- **工程：**HTML 包含作者使用的完整界面、JSON 相册和 JPEG 预览图。保存会生成新的副本。每次导入的相册会获得随机且相互匹配的 ID；每张照片都有自己的 ID，即使重复导入同一文件也一样。移动条目不会更改其 ID。
- **评审副本：**HTML 只包含评审界面、导出时可见的条目和字段白名单。匿名模式会替换标题和文件名，但不会更改不透明 ID，也不会遮盖图像内容。除非明确选择包含，已有决策不会写入副本。
- **反馈：**普通 UTF-8 JSON，不嵌入图片。修改通过相册 ID 与素材 ID 定位，而不是根据顺序或文件名。ID 不是凭据、签名，也不能证明作者身份。

用户输入通过 DOM 文本节点插入。`application/json` 负载会转义 `<`、`>`、`&` 和 Unicode 行分隔符。评审文件没有图片上传、HTML 导入或直接保存到磁盘的功能。请始终把 HTML 视作可执行内容，只向合适的对象分享。

## 评审格式 v1

```json
{
  "format": "snapfolio/review-1",
  "album": "snapfolio-demo-1",
  "changes": [
    {"id": "demo-2", "stars": 5, "picked": true},
    {"id": "demo-5", "note": "Try a tighter crop."}
  ]
}
```

| 字段 | 限制 |
| --- | --- |
| `format` | 必须精确为 `snapfolio/review-1` |
| `album` 与 `id` | 1–60 个 ASCII 字母、数字或连字符 |
| `changes` | 数组，最多 120 条记录，素材 ID 不可重复 |
| `stars` | 可选整数，0–5 |
| `picked` | 可选布尔值 |
| `note` | 可选字符串，最多 400 个 UTF-16 代码单元；允许换行和制表符 |

每条记录必须包含 ID 和至少一个决策字段。未知字段、无效值、重复素材 ID，以及大于 512 KiB 的文件都会被拒绝。解析器接受可选 UTF-8 BOM。对象键遵循原生 `JSON.parse` 行为；生成端应确保每个键只出现一次。

被明确触及的字段可设为 `0`、`false` 或空字符串；省略字段表示“保持原样”，而不是“清空”。同一评审重复应用不会继续产生差异。缺失的照片不会被重新创建。已有字段会与提交值比较，而不是与较早版本的评审副本比较。若两位评审者意见不同，由负责合并的人决定是否应用当前显示的整批修改，不会计算平均值。撤销会撤回整个合并批次。

## Node API

```js
const C = require("./src/core.js");
const fs = require("node:fs");
const raw = fs.readFileSync("examples/fogbound-review.json", "utf8");
const review = C.parseReview(raw);
const sample = {
  id: "snapfolio-demo-1",
  items: [1, 2, 5].map(i => ({
    id: "demo-" + i, stars: 0, picked: false, note: ""
  }))
};
const result = C.merge(sample, raw);
console.log(review.changes.length, result.diff.length); // 3 3
console.log(result.album.items[1].stars); // 5
```

输入相册不会被修改。应用前可以检查 `diff`（索引、修改前后值和变更字段）以及 `missing`（未匹配的 ID）。`C.history(album)` 保留 40 份撤销快照。照片记录之间共享不可变的 JPEG 字符串引用。

## CSV

文件采用 UTF-8 BOM、逗号分隔、CRLF 换行并对单元格加引号。列为 `order,asset_id,filename,picked,stars,note,source_width,source_height`。顺序从当前可见视图的 1 开始；picked 为 0 或 1；双引号会加倍转义。以类似公式的前缀开头的单元格会添加一个前置单引号，降低电子表格误执行风险。CSV 是供人查看的报告，不是无损评审交换格式。

## 贡献者说明

DOM 无关的数据模型应留在 `src/core.js`。作者工程和评审文档都不应需要联网或浏览器存储。新增导出字段时，应同时检查两种匿名设置，并测试文件名相同但属于不同工程的素材。所有界面标签都要提供中英文并覆盖移动端宽度。提交前运行 `npm test`、构建新的独立文件，并用该文件运行浏览器测试套件。
