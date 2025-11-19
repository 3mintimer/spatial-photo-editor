# Spatial Photo Editor / 空間写真編集ツール

[English](#english) | [日本語](#japanese)

---

## English

### Overview

A web-based tool for cropping and editing spatial photos taken with XREAL Beam Pro. This tool allows you to adjust the cropping area and left-right offset of Side-by-Side format spatial photos.

### Features

- **Image Upload**: Supports HEIC, PNG, JPEG, and other formats
- **Aspect Ratio Selection**: Original, 4:3, 16:9
- **View Modes**: Single eye view or full view
- **Left-Right Offset Adjustment**: Adjust the overlap between left and right images for optimal viewing
- **Real-time Preview**: Automatically updates preview when cropping area or offset changes
- **Export**: Download cropped images as a combined Side-by-Side image
- **Multi-language Support**: Japanese and English
- **Mobile Friendly**: Works on Android and iOS devices

### How to Use

1. **Upload Image**: Click "Select Image" and choose a Side-by-Side spatial photo
2. **Adjust Cropping**: 
   - Select aspect ratio (Original, 4:3, or 16:9)
   - Choose view mode (Single Eye or Full View)
   - Drag the blue cropping area to move it
   - Drag the blue handles (corners) to resize
3. **Adjust Left-Right Offset**: Use the slider to adjust the overlap between left and right images
4. **Preview**: The preview updates automatically as you make changes
5. **Export**: Click "Export Image" to download the cropped spatial photo

### Technology Stack

- **Frontend**: React 19 + TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui
- **Build Tool**: Vite
- **Internationalization**: i18next + react-i18next
- **Image Processing**: HTML5 Canvas API

### Installation

```bash
# Clone the repository
git clone https://github.com/3mintimer/spatial-photo-editor.git
cd spatial-photo-editor

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

### Build

```bash
# Build for production
pnpm build

# Preview production build
pnpm preview
```

### License

MIT License

### Credits

This tool was created using [Manus](https://manus.im/invitation/U1EVJ7PZ4GPWGME), an AI-powered development platform.

---

## Japanese

### 概要

XREAL Beam Proで撮影した空間写真をトリミング・編集するためのWebベースのツールです。Side-by-Side形式の空間写真のトリミング範囲と左右オフセットを調整できます。

### 機能

- **画像アップロード**: HEIC、PNG、JPEGなどの形式に対応
- **アスペクト比選択**: オリジナル、4:3、16:9
- **表示モード**: 片目表示または全体表示
- **左右オフセット調整**: 左右の画像のオーバーラップを調整して最適な視聴体験を実現
- **リアルタイムプレビュー**: トリミング範囲やオフセット変更時に自動的にプレビューを更新
- **エクスポート**: トリミングした画像をSide-by-Side形式でダウンロード
- **多言語対応**: 日本語と英語に対応
- **モバイル対応**: AndroidやiOSデバイスで動作

### 使い方

1. **画像をアップロード**: 「画像を選択」をクリックしてSide-by-Side形式の空間写真を選択
2. **トリミング調整**:
   - アスペクト比を選択（オリジナル、4:3、16:9）
   - 表示モードを選択（片目または全体）
   - 青いトリミング領域をドラッグして移動
   - 青いハンドル（四隅）をドラッグしてサイズ変更
3. **左右オフセット調整**: スライダーを使って左右の画像のオーバーラップを調整
4. **プレビュー**: 変更すると自動的にプレビューが更新されます
5. **エクスポート**: 「画像をエクスポート」をクリックしてトリミングした空間写真をダウンロード

### 技術スタック

- **フロントエンド**: React 19 + TypeScript
- **スタイリング**: Tailwind CSS 4
- **UIコンポーネント**: shadcn/ui
- **ビルドツール**: Vite
- **国際化**: i18next + react-i18next
- **画像処理**: HTML5 Canvas API

### インストール

```bash
# リポジトリをクローン
git clone https://github.com/3mintimer/spatial-photo-editor.git
cd spatial-photo-editor

# 依存関係をインストール
pnpm install

# 開発サーバーを起動
pnpm dev
```

### ビルド

```bash
# 本番用にビルド
pnpm build

# 本番ビルドをプレビュー
pnpm preview
```

### ライセンス

MIT License

### クレジット

このツールは[Manus](https://manus.im/invitation/U1EVJ7PZ4GPWGME)（AI駆動の開発プラットフォーム）を使用して作成されました。

---

## Screenshots

### Japanese Interface
![Japanese Interface](docs/screenshot-ja.png)

### English Interface
![English Interface](docs/screenshot-en.png)

---

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

If you encounter any issues or have questions, please [open an issue](https://github.com/3mintimer/spatial-photo-editor/issues) on GitHub.
