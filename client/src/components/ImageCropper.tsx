import { useEffect, useRef, useState } from 'react';
import { AspectRatio, CropArea } from '@/lib/imageUtils';

interface ImageCropperProps {
  image: HTMLImageElement;
  aspectRatio: AspectRatio;
  viewMode: 'single' | 'full';
  onCropChange: (cropArea: CropArea) => void;
}

export function ImageCropper({ image, aspectRatio, viewMode, onCropChange }: ImageCropperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [cropArea, setCropArea] = useState<CropArea>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  // 初期化とアスペクト比変更時の処理
  useEffect(() => {
    if (!image) return;

    const halfWidth = image.width / 2;
    const displayWidth = viewMode === 'single' ? halfWidth : image.width;
    const displayHeight = image.height;

    let cropWidth: number;
    let cropHeight: number;

    switch (aspectRatio) {
      case 'original':
        cropWidth = halfWidth;
        cropHeight = displayHeight;
        break;
      case '3:4':
        if (halfWidth / displayHeight > 3 / 4) {
          cropHeight = displayHeight;
          cropWidth = (cropHeight * 3) / 4;
        } else {
          cropWidth = halfWidth;
          cropHeight = (cropWidth * 4) / 3;
        }
        break;
      case '16:9':
        if (halfWidth / displayHeight > 16 / 9) {
          cropHeight = displayHeight;
          cropWidth = (cropHeight * 16) / 9;
        } else {
          cropWidth = halfWidth;
          cropHeight = (cropWidth * 9) / 16;
        }
        break;
    }

    const newCropArea = {
      x: (halfWidth - cropWidth) / 2,
      y: (displayHeight - cropHeight) / 2,
      width: cropWidth,
      height: cropHeight,
    };

    setCropArea(newCropArea);
    onCropChange(newCropArea);
  }, [image, aspectRatio, viewMode, onCropChange]);

  // キャンバスの描画
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const halfWidth = image.width / 2;
    const displayWidth = viewMode === 'single' ? halfWidth : image.width;
    
    // キャンバスのサイズを設定
    const maxWidth = window.innerWidth - 64; // パディング考慮
    const scale = Math.min(maxWidth / displayWidth, 1);
    
    canvas.width = displayWidth * scale;
    canvas.height = image.height * scale;

    // 画像を描画
    if (viewMode === 'single') {
      // 左半分のみ表示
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
      // 全体表示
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
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // トリミング領域をクリア（左側）
    const scaledCropX = cropArea.x * scale;
    const scaledCropY = cropArea.y * scale;
    const scaledCropWidth = cropArea.width * scale;
    const scaledCropHeight = cropArea.height * scale;

    ctx.clearRect(scaledCropX, scaledCropY, scaledCropWidth, scaledCropHeight);
    
    // トリミング領域を再描画
    if (viewMode === 'single') {
      ctx.drawImage(
        image,
        cropArea.x,
        cropArea.y,
        cropArea.width,
        cropArea.height,
        scaledCropX,
        scaledCropY,
        scaledCropWidth,
        scaledCropHeight
      );
    } else {
      ctx.drawImage(
        image,
        cropArea.x,
        cropArea.y,
        cropArea.width,
        cropArea.height,
        scaledCropX,
        scaledCropY,
        scaledCropWidth,
        scaledCropHeight
      );
    }

    // トリミング領域の枠線を描画
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.strokeRect(scaledCropX, scaledCropY, scaledCropWidth, scaledCropHeight);

    // 右側のトリミング領域も表示（全体モードの場合）
    if (viewMode === 'full') {
      const rightCropX = (halfWidth + cropArea.x) * scale;
      ctx.clearRect(rightCropX, scaledCropY, scaledCropWidth, scaledCropHeight);
      ctx.drawImage(
        image,
        halfWidth + cropArea.x,
        cropArea.y,
        cropArea.width,
        cropArea.height,
        rightCropX,
        scaledCropY,
        scaledCropWidth,
        scaledCropHeight
      );
      ctx.strokeRect(rightCropX, scaledCropY, scaledCropWidth, scaledCropHeight);
    }
  }, [image, cropArea, viewMode]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDragging(true);
    setDragStart({ x, y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;

    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const halfWidth = image.width / 2;
    const displayWidth = viewMode === 'single' ? halfWidth : image.width;
    const scale = canvas.width / displayWidth;

    const dx = (x - dragStart.x) / scale;
    const dy = (y - dragStart.y) / scale;

    const newX = Math.max(0, Math.min(halfWidth - cropArea.width, cropArea.x + dx));
    const newY = Math.max(0, Math.min(image.height - cropArea.height, cropArea.y + dy));

    const newCropArea = {
      ...cropArea,
      x: newX,
      y: newY,
    };

    setCropArea(newCropArea);
    onCropChange(newCropArea);
    setDragStart({ x, y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="flex justify-center items-center">
      <canvas
        ref={canvasRef}
        className="cursor-move border border-border rounded-lg"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
    </div>
  );
}
