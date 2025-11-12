import { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ImageCropper } from '@/components/ImageCropper';
import { loadImage, cropSideBySideImage, downloadBlob, type AspectRatio, type CropArea } from '@/lib/imageUtils';
import { Upload, Download, Eye, Scissors } from 'lucide-react';
import { toast } from 'sonner';
import { APP_TITLE } from '@/const';

type ViewMode = 'single' | 'full';

export default function Home() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('original');
  const [viewMode, setViewMode] = useState<ViewMode>('single');
  const [cropArea, setCropArea] = useState<CropArea | null>(null);
  const [lrOffset, setLrOffset] = useState<number>(0);
  const [maxOffset, setMaxOffset] = useState<number>(500);
  const [previewBlobs, setPreviewBlobs] = useState<{ left: Blob; right: Blob; combined: Blob } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 画像ファイルのチェック
    if (!file.type.startsWith('image/')) {
      toast.error('画像ファイルを選択してください');
      return;
    }

    try {
      const img = await loadImage(file);
      setImage(img);
      setPreviewBlobs(null);
      toast.success('画像を読み込みました');
    } catch (error) {
      toast.error('画像の読み込みに失敗しました');
      console.error(error);
    }
  };

  const handleCropChange = useCallback((newCropArea: CropArea) => {
    setCropArea(newCropArea);
  }, []);

  const handleOffsetChange = useCallback((value: number[]) => {
    if (!image || !cropArea) return;
    
    const newOffset = value[0];
    const halfWidth = image.width / 2;
    
    // 境界チェック
    const maxLeftOffset = Math.min(
      cropArea.x * 2,
      (halfWidth - cropArea.x - cropArea.width) * 2
    );
    
    // オフセットを制限
    const clampedOffset = Math.max(-maxLeftOffset, Math.min(maxLeftOffset, newOffset));
    
    setLrOffset(clampedOffset);
    
    // cropAreaを更新
    setCropArea(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        lrOffset: clampedOffset,
      };
    });
  }, [image, cropArea]);

  const handleGeneratePreview = async () => {
    if (!image || !cropArea) {
      toast.error('画像とトリミング領域が必要です');
      return;
    }

    try {
      const blobs = await cropSideBySideImage(image, cropArea);
      setPreviewBlobs(blobs);
      toast.success('プレビューを生成しました');
    } catch (error) {
      toast.error('プレビューの生成に失敗しました');
      console.error(error);
    }
  };

  // cropAreaが変更されたときに自動的にプレビューを更新
  useEffect(() => {
    if (image && cropArea && cropArea.width > 0) {
      const updatePreview = async () => {
        try {
          const blobs = await cropSideBySideImage(image, cropArea);
          setPreviewBlobs(blobs);
        } catch (error) {
          console.error('プレビューの更新に失敗しました', error);
        }
      };
      updatePreview();
    }
  }, [image, cropArea]);

  const handleExport = () => {
    if (!previewBlobs) {
      toast.error('まずプレビューを生成してください');
      return;
    }

    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      downloadBlob(previewBlobs.combined, `spatial-photo-${timestamp}.png`);
      toast.success('画像をダウンロードしました');
    } catch (error) {
      toast.error('ダウンロードに失敗しました');
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container py-8">
        {/* ヘッダー */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-2">{APP_TITLE}</h1>
          <p className="text-muted-foreground">
            XREAL Beam Proで撮影した空間写真をトリミングして編集
          </p>
        </div>

        {/* メインコンテンツ */}
        <div className="grid gap-6">
          {/* ステップ1: 画像アップロード */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                ステップ1: 画像をアップロード
              </CardTitle>
              <CardDescription>
                Side-by-Side形式の空間写真を選択してください（HEIC、PNG、JPEGなど）
              </CardDescription>
            </CardHeader>
            <CardContent>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                className="w-full"
              >
                <Upload className="w-4 h-4 mr-2" />
                画像を選択
              </Button>
              {image && (
                <p className="mt-2 text-sm text-muted-foreground">
                  画像サイズ: {image.width} × {image.height}px
                </p>
              )}
            </CardContent>
          </Card>

          {/* ステップ2: トリミング設定 */}
          {image && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scissors className="w-5 h-5" />
                  ステップ2: トリミング設定
                </CardTitle>
                <CardDescription>
                  アスペクト比と表示モードを選択し、トリミング範囲をドラッグして調整
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* アスペクト比選択 */}
                <div className="space-y-2">
                  <Label>アスペクト比（片目あたり）</Label>
                  <RadioGroup
                    value={aspectRatio}
                    onValueChange={(value) => setAspectRatio(value as AspectRatio)}
                    className="flex gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="original" id="original" />
                      <Label htmlFor="original" className="cursor-pointer">
                        オリジナル
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="4:3" id="4:3" />
                      <Label htmlFor="4:3" className="cursor-pointer">
                        4:3
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="16:9" id="16:9" />
                      <Label htmlFor="16:9" className="cursor-pointer">
                        16:9
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* 表示モード選択 */}
                <div className="space-y-2">
                  <Label>表示モード</Label>
                  <RadioGroup
                    value={viewMode}
                    onValueChange={(value) => setViewMode(value as ViewMode)}
                    className="flex gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="single" id="single" />
                      <Label htmlFor="single" className="cursor-pointer">
                        片目モード
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="full" id="full" />
                      <Label htmlFor="full" className="cursor-pointer">
                        全体モード
                      </Label>
                    </div>
                </RadioGroup>
              </div>

              {/* 左右オフセット調整 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>左右オフセット: {lrOffset}px</Label>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="maxOffset" className="text-sm text-muted-foreground">
                      最大値:
                    </Label>
                    <Input
                      id="maxOffset"
                      type="number"
                      value={maxOffset}
                      onChange={(e) => setMaxOffset(Number(e.target.value))}
                      className="w-20 h-8"
                      min={100}
                      max={2000}
                    />
                  </div>
                </div>
                <Slider
                  value={[lrOffset]}
                  onValueChange={handleOffsetChange}
                  min={-maxOffset}
                  max={maxOffset}
                  step={1}
                  className="w-full"
                  disabled={!image}
                />
                <p className="text-xs text-muted-foreground">
                  マイナス: 左右が近づく（収束） / プラス: 左右が離れる（発散）
                </p>
              </div>

              {/* クロッパー */}
                <div className="bg-card rounded-lg p-4 border border-border">
                <ImageCropper
                  image={image}
                  aspectRatio={aspectRatio}
                  viewMode={viewMode}
                  lrOffset={lrOffset}
                  onCropChange={handleCropChange}
                />
                  <div className="mt-4 space-y-2">
                    <p className="text-sm text-muted-foreground text-center">
                      ■ トリミング領域をドラッグで移動できます
                    </p>
                    <p className="text-sm text-muted-foreground text-center">
                      ■ 青いハンドル（四隅）をドラッグでサイズ変更できます
                    </p>
                  </div>
                    {/* 自動プレビューの説明 */}
                <div className="text-center py-2">
                  <p className="text-sm text-muted-foreground">
                    トリミング範囲や左右オフセットを変更すると、自動的にプレビューが更新されます
                  </p>
                </div>
              </div>
              </CardContent>
            </Card>
          )}

          {/* ステップ3: プレビューとエクスポート */}
          {previewBlobs && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  ステップ3: プレビューとエクスポート
                </CardTitle>
                <CardDescription>
                  トリミング結果を確認してダウンロード
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs defaultValue="combined" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="combined">結合画像</TabsTrigger>
                    <TabsTrigger value="left">左目</TabsTrigger>
                    <TabsTrigger value="right">右目</TabsTrigger>
                  </TabsList>
                  <TabsContent value="combined" className="mt-4">
                    <img
                      src={URL.createObjectURL(previewBlobs.combined)}
                      alt="結合プレビュー"
                      className="w-full rounded-lg border border-border"
                    />
                  </TabsContent>
                  <TabsContent value="left" className="mt-4">
                    <img
                      src={URL.createObjectURL(previewBlobs.left)}
                      alt="左目プレビュー"
                      className="w-full rounded-lg border border-border"
                    />
                  </TabsContent>
                  <TabsContent value="right" className="mt-4">
                    <img
                      src={URL.createObjectURL(previewBlobs.right)}
                      alt="右目プレビュー"
                      className="w-full rounded-lg border border-border"
                    />
                  </TabsContent>
                </Tabs>

                <Button onClick={handleExport} className="w-full" size="lg">
                  <Download className="w-4 h-4 mr-2" />
                  ダウンロード
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* フッター */}
        <div className="mt-12 text-center space-y-4">
          <div className="border-t border-border pt-8">
            <h2 className="text-2xl font-bold mb-2">あなたもオリジナルツールを作ってみませんか？</h2>
            <p className="text-muted-foreground mb-4">
              このツールはManusを使って作成されました。
              <br />
              プログラミング知識がなくても、AIがあなたのアイデアを形にします。
            </p>
            <Button asChild variant="default" size="lg">
              <a
                href="https://manus.im/invitation/U1EVJ7PZ4GPWGME"
                target="_blank"
                rel="noopener noreferrer"
              >
                Manusを試してみる
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
