<p align="center">
  <img src="docs/lamp.svg" width="96" alt="Lamp">
</p>

<h1 align="center">Lamp</h1>

<p align="center">
  给书桌上的台灯做的一块屏幕。
</p>

<p align="center">
  <a href="https://github.com/songyu00yo/lamp/actions/workflows/check.yml"><img alt="Checks" src="https://github.com/songyu00yo/lamp/actions/workflows/check.yml/badge.svg"></a>
  <img alt="Rust" src="https://img.shields.io/badge/Rust-2021-343c52">
  <img alt="Tauri 2" src="https://img.shields.io/badge/Tauri-2-397f96">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-588274"></a>
</p>

![Lamp 的内置湖景，亮度变化会点亮小屋和它在水中的倒影](docs/preview.png)

2024 年开始折腾这盏台灯。最早的版本用 Python 和 Kivy 写，后来换成了 Rust 和 Tauri。2026 年整理旧项目时，重新做了玻璃效果、调光手感和壁纸选择器。这个仓库从本次重构开始记录版本。

平时只看得到时间和亮度。点一下亮度条，白色填充滑到目标位置。按住拖动，它就跟着手走。松手时才保存亮度、发出灯控指令。

## 操作

| 操作 | 效果 |
| --- | --- |
| 点击小太阳 / 大太阳 | 开关灯并记住上次亮度 / 调到最亮 |
| 点击时间 | 换一张壁纸 |
| 右键 | 打开并刷新选图页，再次右键返回 |
| 长按时间或按 W | 打开选图页，优先使用缓存 |
| 选图页滚轮或按 R | 刷新一张风景、两张二次元图片，保留右下角的本地图 |
| 拖入图片，或在选图页按 L | 导入本地 JPG、PNG、WebP 图片，最大 20 MB |
| 按 A | 开关每 10 分钟自动换图 |
| 空格 / 方向键 | 开关灯 / 调节亮度 |

## 运行

Windows 上需要 Rust 稳定版、Visual Studio C++ 生成工具和 WebView2。双击 `启动台灯.cmd`，首次启动会调用 Cargo 构建。也可以在仓库根目录运行下面的命令，修改源码后用它重新构建。

```powershell
cargo run --locked --manifest-path src-tauri/Cargo.toml
```

界面使用原生 JavaScript、SVG 和 Canvas，运行时不需要 Node.js。时钟的七段数字由 SVG 绘制，湖景在本地生成。

**Windows 运行模拟灯控。** Linux ARM 版本保留了基于 rppal 的 GPIO 和 PWM 驱动，尚未在开发板上验收。驱动参数见 [gpio.rs](src-tauri/src/gpio.rs)。

## 壁纸和本地数据

启动时会向 [t.alcy.cc](https://t.alcy.cc/) 请求风景和二次元壁纸。在线图片由第三方提供，内容随机。程序在本机保存偏好、导入的图片和最近的选图缓存。网络不可用时可以继续用缓存或内置湖景。

## 测试

```powershell
cargo test --locked --manifest-path src-tauri/Cargo.toml
npm install --no-save --no-package-lock playwright-core@1.66.1
node --test tests/ui.cjs
```

界面测试使用本机 Edge 和仓库内的图标模拟图片服务，覆盖调光、壁纸刷新、网络失败和离线恢复。

## 许可

本仓库代码和原创图形采用 [MIT](LICENSE) 许可。在线接口返回的壁纸及用户导入的图片不在许可范围内。
