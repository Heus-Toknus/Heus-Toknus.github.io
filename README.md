# Heus-Toknus.github.io

网站：[heustokenas.cn](https://heustokenas.cn/)

## 小站

- [提示词课 · 教 AI 干活](https://heustokenas.cn/prompt-guide/) — 8 节课，教你把话说明白
- [栈课](https://heustokenas.cn/zhanke/) — 自学 C，手机浏览器就能学
- [写作营](https://heustokenas.cn/c-xiezuo/) — 自己写 C，编译通过才算过
- [慢慢懂 C++](https://heustokenas.cn/manmandong-cpp/) — 不用看视频，手机浏览器就能学
- [软风原野](https://heustokenas.itch.io/softwind-walk) — 自己写的 Unity 草地小游戏

## 原野手记和作品馆

从 [学习档案](/#archive) 进入上次学习的位置，在 [成就](/#badges) 查看原野奇遇。设置里的「导出记录」生成包含课程进度、写作营草稿、成就和偏好的 JSON。导入会先校验格式，确认后替换本机对应记录。浏览器之间不会自动同步。

[作品馆](/works/) 收录《软风原野》的游戏截图、角色短片、Windows 下载和[开发日志](/works/#log)。短片使用站内的小晴模型渲染。助理区使用 `images/cast/` 下的透明立绘，原有素材保留在 `images/`。对话使用本地预设文本，无需 API 密钥。

## 本地运行与离线检查

这是一个静态网站。请从仓库根目录启动 HTTP 服务，直接打开 HTML 文件无法运行课程请求和离线缓存。

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

打开 [本地首页](http://127.0.0.1:3000/)，联网等到设置显示「已可离线阅读」。随后可在开发者工具中模拟断网，刷新首页并访问栈课、写作营、慢慢懂 C++、Unity 基础和 C 语言随身练。Windows 编译器和 Unity 编辑器仍需另行安装。

- 档案从五门本地课程读取进度。Unity 按手动标记的课文计数。学习天数按本机日期去重，从启用手记后开始累计。
- 提示词课和高数复习为独立项目，仅在同源浏览器有记录时展示答题统计。备份和离线包不含这两个项目、紫核计划、游戏或三维模型。
- 离线缓存只在 HTTPS 或本机回环地址生效。改动离线文件时，更新 `sw.js` 的缓存版本号和资源清单。部署后关闭旧标签页，再打开网站并断网检查。
