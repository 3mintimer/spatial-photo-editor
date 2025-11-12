import { useEffect, useRef, useState } from 'react';
import { AspectRatio, CropArea } from '@/lib/imageUtils';

interface ImageCropperProps {
  image: HTMLImageElement;
  aspectRatio: AspectRatio;
  viewMode: 'single' | 'full';
  lrOffset: number;
  onCropChange: (cropArea: CropArea) => void;
}

type DragMode = 'none' | 'move' | 'resize-nw' | 'resize-ne' | 'resize-sw' | 'resize-se';

export function ImageCropper({ image, aspectRatio, viewMode, lrOffset, onCropChange }: ImageCropperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dragMode, setDragMode] = useState<DragMode>('none');
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [cropArea, setCropArea] = useState<CropArea>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    lrOffset: 0,
  });

  // アスペクト比の数値を取得
  const getAspectRatioValue = (): number | null => {
    switch (aspectRatio) {
      case 'original':
        return null;
      case '4:3':
        return 4 / 3;
      case '16:9':
        return 16 / 9;
    }
  };

  // 初期化とアスペクト比変更時の処理
  useEffect(() => {
    if (!image) return;

    const halfWidth = image.width / 2;
    const displayHeight = image.height;

    let cropWidth: number;
    let cropHeight: number;

    const ratio = getAspectRatioValue();
    
    if (ratio === null) {
      // オリジナル比率
      cropWidth = halfWidth;
      cropHeight = displayHeight;
    } else {
      // 指定された比率
      if (halfWidth / displayHeight > ratio) {
        // 高さ基準
        cropHeight = displayHeight;
        cropWidth = cropHeight * ratio;
      } else {
        // 幅基準
        cropWidth = halfWidth;
        cropHeight = cropWidth / ratio;
      }
    }

    const newCropArea = {
      x: (halfWidth - cropWidth) / 2,
      y: (displayHeight - cropHeight) / 2,
      width: cropWidth,
      height: cropHeight,
      lrOffset: lrOffset,
    };

    setCropArea(newCropArea);
    onCropChange(newCropArea);
  }, [image, aspectRatio, viewMode, lrOffset, onCropChange]);

  // lrOffsetが変更されたときにcropAreaを更新
  useEffect(() => {
    if (cropArea.width > 0) {
      const updatedCropArea = {
        ...cropArea,
        lrOffset,
      };
      setCropArea(updatedCropArea);
      onCropChange(updatedCropArea);
    }
  }, [lrOffset]);

  // キャンバスに描画
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const halfWidth = image.width / 2;
    const displayWidth = viewMode === 'single' ? halfWidth : image.width;
    
    // キャンバスのサイズを設定
    const maxWidth = Math.min(window.innerWidth - 64, 1200);
    const scale = Math.min(maxWidth / displayWidth, 1);
    
    canvas.width = displayWidth * scale;
    canvas.height = image.height * scale;

    // 画像を描画
    if (viewMode === 'single') {
      ctx.drawImage(
        image,
        0,
        0,
        halfWidth,
        image.height,
        0,
        0,
        canvas.width,
        canvas.height
      );
    } else {
      ctx.drawImage(
        image,
        0,
        0,
        image.width,
        image.height,
        0,
        0,
        canvas.width,
        canvas.height
      );
    }

    // 暗いオーバーレイを描画
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 左右オフセットを考慮したトリミング領域
    const leftOffsetX = cropArea.x - cropArea.lrOffset / 2;
    const rightOffsetX = cropArea.x + cropArea.lrOffset / 2;
    
    const scaledCropX = cropArea.x * scale;
    const scaledCropY = cropArea.y * scale;
    const scaledCropWidth = cropArea.width * scale;
    const scaledCropHeight = cropArea.height * scale;
    const scaledLeftOffsetX = leftOffsetX * scale;

    ctx.clearRect(scaledLeftOffsetX, scaledCropY, scaledCropWidth, scaledCropHeight);
    
    // 左目用トリミング領域を再描画（オフセット適用）
    if (viewMode === 'single') {
      ctx.drawImage(
        image,
        leftOffsetX,
        cropArea.y,
        cropArea.width,
        cropArea.height,
        scaledLeftOffsetX,
        scaledCropY,
        scaledCropWidth,
        scaledCropHeight
      );
    } else {
      ctx.drawImage(
        image,
        leftOffsetX,
        cropArea.y,
        cropArea.width,
        cropArea.height,
        scaledLeftOffsetX,
        scaledCropY,
        scaledCropWidth,
        scaledCropHeight
      );
    }

    // 左目用トリミング領域の枠線を描画
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.strokeRect(scaledLeftOffsetX, scaledCropY, scaledCropWidth, scaledCropHeight);

    // 左目用リサイズハンドルを描画
    const handleSize = 20;
    const handles = [
      { x: scaledLeftOffsetX, y: scaledCropY }, // 左上
      { x: scaledLeftOffsetX + scaledCropWidth, y: scaledCropY }, // 右上
      { x: scaledLeftOffsetX, y: scaledCropY + scaledCropHeight }, // 左下
      { x: scaledLeftOffsetX + scaledCropWidth, y: scaledCropY + scaledCropHeight }, // 右下
    ];

    ctx.fillStyle = '#3b82f6';
    handles.forEach(handle => {
      ctx.fillRect(
        handle.x - handleSize / 2,
        handle.y - handleSize / 2,
        handleSize,
        handleSize
      );
    });

    // 右側のトリミング領域も表示（全体モードの場合、オフセット適用）
    if (viewMode === 'full') {
      const scaledRightOffsetX = (halfWidth + rightOffsetX) * scale;
      ctx.clearRect(scaledRightOffsetX, scaledCropY, scaledCropWidth, scaledCropHeight);
      ctx.drawImage(
        image,
        halfWidth + rightOffsetX,
        cropArea.y,
        cropArea.width,
        cropArea.height,
        scaledRightOffsetX,
        scaledCropY,
        scaledCropWidth,
        scaledCropHeight
      );
      ctx.strokeRect(scaledRightOffsetX, scaledCropY, scaledCropWidth, scaledCropHeight);
      
      // 右側のハンドルも描画
      const rightHandles = [
        { x: scaledRightOffsetX, y: scaledCropY },
        { x: scaledRightOffsetX + scaledCropWidth, y: scaledCropY },
        { x: scaledRightOffsetX, y: scaledCropY + scaledCropHeight },
        { x: scaledRightOffsetX + scaledCropWidth, y: scaledCropY + scaledCropHeight },
      ];
      rightHandles.forEach(handle => {
        ctx.fillRect(
          handle.x - handleSize / 2,
          handle.y - handleSize / 2,
          handleSize,
          handleSize
        );
      });
    }
  }, [image, cropArea, viewMode]);

  // マウス/タッチ位置の取得
  const getPointerPosition = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    
    if ('touches' in e) {
      // タッチイベント
      const touch = e.touches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      };
    } else {
      // マウスイベント
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  // ドラッグモードの判定
  const getDragMode = (x: number, y: number): DragMode => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return 'none';

    const halfWidth = image.width / 2;
    const displayWidth = viewMode === 'single' ? halfWidth : image.width;
    const scale = canvas.width / displayWidth;

    const scaledCropX = cropArea.x * scale;
    const scaledCropY = cropArea.y * scale;
    const scaledCropWidth = cropArea.width * scale;
    const scaledCropHeight = cropArea.height * scale;

    const handleSize = 20;
    const tolerance = handleSize;

    // 各コーナーのハンドル判定
    if (Math.abs(x - scaledCropX) < tolerance && Math.abs(y - scaledCropY) < tolerance) {
      return 'resize-nw';
    }
    if (Math.abs(x - (scaledCropX + scaledCropWidth)) < tolerance && Math.abs(y - scaledCropY) < tolerance) {
      return 'resize-ne';
    }
    if (Math.abs(x - scaledCropX) < tolerance && Math.abs(y - (scaledCropY + scaledCropHeight)) < tolerance) {
      return 'resize-sw';
    }
    if (Math.abs(x - (scaledCropX + scaledCropWidth)) < tolerance && Math.abs(y - (scaledCropY + scaledCropHeight)) < tolerance) {
      return 'resize-se';
    }

    // トリミング領域内の判定
    if (
      x >= scaledCropX &&
      x <= scaledCropX + scaledCropWidth &&
      y >= scaledCropY &&
      y <= scaledCropY + scaledCropHeight
    ) {
      return 'move';
    }

    return 'none';
  };

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const pos = getPointerPosition(e);
    const mode = getDragMode(pos.x, pos.y);
    
    setDragMode(mode);
    setDragStart(pos);
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (dragMode === 'none') return;
    e.preventDefault();

    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const pos = getPointerPosition(e);
    const halfWidth = image.width / 2;
    const displayWidth = viewMode === 'single' ? halfWidth : image.width;
    const scale = canvas.width / displayWidth;

    const dx = (pos.x - dragStart.x) / scale;
    const dy = (pos.y - dragStart.y) / scale;

    const ratio = getAspectRatioValue();

    if (dragMode === 'move') {
      // 移動
      const newX = Math.max(0, Math.min(halfWidth - cropArea.width, cropArea.x + dx));
      const newY = Math.max(0, Math.min(image.height - cropArea.height, cropArea.y + dy));

      const newCropArea = {
        ...cropArea,
        x: newX,
        y: newY,
      };

      setCropArea(newCropArea);
      onCropChange(newCropArea);
      setDragStart(pos);
    } else if (dragMode.startsWith('resize-')) {
      // リサイズ
      let newX = cropArea.x;
      let newY = cropArea.y;
      let newWidth = cropArea.width;
      let newHeight = cropArea.height;

      if (dragMode === 'resize-nw') {
        newX = cropArea.x + dx;
        newY = cropArea.y + dy;
        newWidth = cropArea.width - dx;
        newHeight = cropArea.height - dy;
      } else if (dragMode === 'resize-ne') {
        newY = cropArea.y + dy;
        newWidth = cropArea.width + dx;
        newHeight = cropArea.height - dy;
      } else if (dragMode === 'resize-sw') {
        newX = cropArea.x + dx;
        newWidth = cropArea.width - dx;
        newHeight = cropArea.height + dy;
      } else if (dragMode === 'resize-se') {
        newWidth = cropArea.width + dx;
        newHeight = cropArea.height + dy;
      }

      // アスペクト比を維持
      if (ratio !== null) {
        const currentRatio = newWidth / newHeight;
        if (currentRatio > ratio) {
          newWidth = newHeight * ratio;
        } else {
          newHeight = newWidth / ratio;
        }
      }

      // 最小サイズ
      const minSize = 50;
      if (newWidth < minSize || newHeight < minSize) return;

      // 境界チェック
      if (newX < 0) {
        newWidth += newX;
        newX = 0;
      }
      if (newY < 0) {
        newHeight += newY;
        newY = 0;
      }
      if (newX + newWidth > halfWidth) {
        newWidth = halfWidth - newX;
        if (ratio !== null) {
          newHeight = newWidth / ratio;
        }
      }
      if (newY + newHeight > image.height) {
        newHeight = image.height - newY;
        if (ratio !== null) {
          newWidth = newHeight * ratio;
        }
      }

      const newCropArea = {
        x: newX,
        y: newY,
        width: newWidth,
        height: newHeight,
        lrOffset: cropArea.lrOffset,
      };

      setCropArea(newCropArea);
      onCropChange(newCropArea);
      setDragStart(pos);
    }
  };

  const handlePointerUp = () => {
    setDragMode('none');
  };

  return (
    <div className="flex justify-center items-center">
      <canvas
        ref={canvasRef}
        className="cursor-move border border-border rounded-lg touch-none"
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
      />
    </div>
  );
}
