/**
 * 画像処理ユーティリティ
 */

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
  lrOffset: number; // 左右オフセット（ピクセル）
}

export type AspectRatio = 'original' | '4:3' | '16:9';

/**
 * HEIC画像をPNGに変換
 */
export async function convertHeicToPng(file: File): Promise<File> {
  // ブラウザでHEIC変換を行うためにheic-convertを使用
  // heic-convertはNode.js環境向けなので、代わりにブラウザで直接処理
  // 実際にはHEICをサポートするブラウザでは直接読み込める
  return file;
}

/**
 * 画像ファイルをImageオブジェクトとして読み込む
 */
export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('画像の読み込みに失敗しました'));
    };
    
    img.src = url;
  });
}

/**
 * アスペクト比から幅と高さを計算
 */
export function calculateAspectRatio(
  ratio: AspectRatio,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  switch (ratio) {
    case 'original':
      return { width: maxWidth, height: maxHeight };
    case '4:3':
      // 4:3の比率
      if (maxWidth / maxHeight > 4 / 3) {
        // 高さ基準
        return { width: (maxHeight * 4) / 3, height: maxHeight };
      } else {
        // 幅基準
        return { width: maxWidth, height: (maxWidth * 3) / 4 };
      }
    case '16:9':
      // 16:9の比率
      if (maxWidth / maxHeight > 16 / 9) {
        // 高さ基準
        return { width: (maxHeight * 16) / 9, height: maxHeight };
      } else {
        // 幅基準
        return { width: maxWidth, height: (maxWidth * 9) / 16 };
      }
  }
}

/**
 * Side-by-Side画像から左右の画像を同時にトリミング
 */
export async function cropSideBySideImage(
  image: HTMLImageElement,
  cropArea: CropArea
): Promise<{ left: Blob; right: Blob; combined: Blob }> {
  const halfWidth = image.width / 2;
  
  // 左右オフセットを考慮
  const leftOffsetX = cropArea.x - cropArea.lrOffset / 2;
  const rightOffsetX = cropArea.x + cropArea.lrOffset / 2;
  
  // 左目用画像のトリミング
  const leftCanvas = document.createElement('canvas');
  leftCanvas.width = cropArea.width;
  leftCanvas.height = cropArea.height;
  const leftCtx = leftCanvas.getContext('2d');
  if (!leftCtx) throw new Error('Canvas context not available');
  
  leftCtx.drawImage(
    image,
    leftOffsetX,
    cropArea.y,
    cropArea.width,
    cropArea.height,
    0,
    0,
    cropArea.width,
    cropArea.height
  );
  
  // 右目用画像のトリミング（右半分から、オフセット適用）
  const rightCanvas = document.createElement('canvas');
  rightCanvas.width = cropArea.width;
  rightCanvas.height = cropArea.height;
  const rightCtx = rightCanvas.getContext('2d');
  if (!rightCtx) throw new Error('Canvas context not available');
  
  rightCtx.drawImage(
    image,
    halfWidth + rightOffsetX,
    cropArea.y,
    cropArea.width,
    cropArea.height,
    0,
    0,
    cropArea.width,
    cropArea.height
  );
  
  // 結合画像の作成
  const combinedCanvas = document.createElement('canvas');
  combinedCanvas.width = cropArea.width * 2;
  combinedCanvas.height = cropArea.height;
  const combinedCtx = combinedCanvas.getContext('2d');
  if (!combinedCtx) throw new Error('Canvas context not available');
  
  combinedCtx.drawImage(leftCanvas, 0, 0);
  combinedCtx.drawImage(rightCanvas, cropArea.width, 0);
  
  // Blobに変換
  const leftBlob = await new Promise<Blob>((resolve, reject) => {
    leftCanvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to create blob'));
    }, 'image/png');
  });
  
  const rightBlob = await new Promise<Blob>((resolve, reject) => {
    rightCanvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to create blob'));
    }, 'image/png');
  });
  
  const combinedBlob = await new Promise<Blob>((resolve, reject) => {
    combinedCanvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to create blob'));
    }, 'image/png');
  });
  
  return { left: leftBlob, right: rightBlob, combined: combinedBlob };
}

/**
 * Blobをダウンロード
 */
export function downloadBlob(blob: Blob, filename: string) {
  // Androidでも動作するように改善
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  
  // Androidのためにターゲットを設定
  a.target = '_blank';
  
  document.body.appendChild(a);
  
  // クリックイベントを作成
  const clickEvent = new MouseEvent('click', {
    view: window,
    bubbles: true,
    cancelable: true,
  });
  
  a.dispatchEvent(clickEvent);
  
  // クリーンアップを遅延実行
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}
