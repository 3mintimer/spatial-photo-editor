import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  ja: {
    translation: {
      // ヘッダー
      title: '空間写真編集ツール',
      subtitle: 'XREAL Beam Proで撮影した空間写真をトリミングして編集',
      
      // ステップ1
      step1: 'ステップ1: 画像をアップロード',
      step1Desc: 'Side-by-Side形式の空間写真を選択してください（HEIC、PNG、JPEGなど）',
      selectImage: '画像を選択',
      
      // ステップ2
      step2: 'ステップ2: トリミング設定',
      aspectRatio: 'アスペクト比',
      original: 'オリジナル',
      viewMode: '表示モード',
      singleEye: '片目',
      fullView: '全体',
      lrOffset: '左右オフセット',
      lrOffsetDesc: '左右の画像のオーバーラップを調整します',
      maxOffsetRange: '最大オフセット範囲',
      dragToMove: '■ トリミング領域をドラッグで移動できます',
      dragHandles: '■ 青いハンドル（四隅）をドラッグでサイズ変更できます',
      autoPreview: 'トリミング範囲や左右オフセットを変更すると、自動的にプレビューが更新されます',
      
      // ステップ3
      step3: 'ステップ3: プレビューとエクスポート',
      leftEye: '左目',
      rightEye: '右目',
      exportImage: '画像をエクスポート',
      
      // フッター
      createYourOwn: 'あなたもオリジナルツールを作ってみませんか？',
      madeWithManus: 'このツールはManusを使って作成されました。',
      aiHelps: 'プログラミング知識がなくても、AIがあなたのアイデアを形にします。',
      tryManus: 'Manusを試してみる',
      
      // トースト
      imageRequired: '画像とトリミング領域が必要です',
      previewGenerated: 'プレビューを生成しました',
      previewFailed: 'プレビューの生成に失敗しました',
      generatePreviewFirst: 'まずプレビューを生成してください',
      exportSuccess: '画像をエクスポートしました',
      exportFailed: '画像のエクスポートに失敗しました',
    },
  },
  en: {
    translation: {
      // Header
      title: 'Spatial Photo Editor',
      subtitle: 'Crop and edit spatial photos taken with XREAL Beam Pro',
      
      // Step 1
      step1: 'Step 1: Upload Image',
      step1Desc: 'Select a Side-by-Side spatial photo (HEIC, PNG, JPEG, etc.)',
      selectImage: 'Select Image',
      
      // Step 2
      step2: 'Step 2: Cropping Settings',
      aspectRatio: 'Aspect Ratio',
      original: 'Original',
      viewMode: 'View Mode',
      singleEye: 'Single Eye',
      fullView: 'Full View',
      lrOffset: 'Left-Right Offset',
      lrOffsetDesc: 'Adjust the overlap between left and right images',
      maxOffsetRange: 'Max Offset Range',
      dragToMove: '■ Drag the cropping area to move it',
      dragHandles: '■ Drag the blue handles (corners) to resize',
      autoPreview: 'Preview updates automatically when you change cropping area or left-right offset',
      
      // Step 3
      step3: 'Step 3: Preview and Export',
      leftEye: 'Left Eye',
      rightEye: 'Right Eye',
      exportImage: 'Export Image',
      
      // Footer
      createYourOwn: 'Want to create your own tool?',
      madeWithManus: 'This tool was created using Manus.',
      aiHelps: 'Even without programming knowledge, AI brings your ideas to life.',
      tryManus: 'Try Manus',
      
      // Toast
      imageRequired: 'Image and cropping area are required',
      previewGenerated: 'Preview generated',
      previewFailed: 'Failed to generate preview',
      generatePreviewFirst: 'Please generate preview first',
      exportSuccess: 'Image exported',
      exportFailed: 'Failed to export image',
    },
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') || 'ja',
    fallbackLng: 'ja',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
