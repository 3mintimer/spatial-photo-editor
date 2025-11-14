import { useState, useRef, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ImageCropper } from '@/components/ImageCropper';
import { loadImage, cropSideBySideImage, downloadBlob, type AspectRatio, type CropArea } from '@/lib/imageUtils';
import { Upload, Download, Eye, Scissors, Languages } from 'lucide-react';
import { toast } from 'sonner';
import { APP_TITLE } from '@/const';

type ViewMode = 'single' | 'full';

export default function Home() {
  const { t, i18n } = useTranslation();
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('original');
  const [viewMode, setViewMode] = useState<ViewMode>('single');
  const [cropArea, setCropArea] = useState<CropArea | null>(null);
  const [lrOffset, setLrOffset] = useState<number>(0);
  const [maxOffset, setMaxOffset] = useState<number>(500);
  const [previewBlobs, setPreviewBlobs] = useState<{ left: Blob; right: Blob; combined: Blob } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'ja' ? 'en' : 'ja';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const img = await loadImage(file);
      setImage(img);
      setCropArea(null);
      setPreviewBlobs(null);
      setLrOffset(0);
    } catch (error) {
      toast.error(t('previewFailed'));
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
      toast.error(t('imageRequired'));
      return;
    }

    try {
      const blobs = await cropSideBySideImage(image, cropArea);
      setPreviewBlobs(blobs);
      toast.success(t('previewGenerated'));
    } catch (error) {
      toast.error(t('previewFailed'));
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
          console.error(t('previewFailed'), error);
        }
      };
      updatePreview();
    }
  }, [image, cropArea, t]);

  const handleExport = () => {
    if (!previewBlobs) {
      toast.error(t('generatePreviewFirst'));
      return;
    }

    try {
      downloadBlob(previewBlobs.combined, 'spatial-photo-cropped.jpg');
      toast.success(t('exportSuccess'));
    } catch (error) {
      toast.error(t('exportFailed'));
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        {/* 言語切り替えボタン */}
        <div className="flex justify-end mb-4">
          <Button
            onClick={toggleLanguage}
            variant="outline"
            size="sm"
          >
            <Languages className="w-4 h-4 mr-2" />
            {i18n.language === 'ja' ? 'English' : '日本語'}
          </Button>
        </div>

        {/* ヘッダー */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-2">{t('title')}</h1>
          <p className="text-muted-foreground">
            {t('subtitle')}
          </p>
        </div>

        {/* メインコンテンツ */}
        <div className="grid gap-6">
          {/* ステップ1: 画像アップロード */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                {t('step1')}
              </CardTitle>
              <CardDescription>
                {t('step1Desc')}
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
                {t('selectImage')}
              </Button>
              {image && (
                <p className="mt-2 text-sm text-muted-foreground">
                  {i18n.language === 'ja' ? `画像サイズ: ${image.width} × ${image.height}px` : `Image size: ${image.width} × ${image.height}px`}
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
                  {t('step2')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
              {/* アスペクト比選択 */}
              <div className="space-y-2">
                <Label>{t('aspectRatio')}</Label>
                <RadioGroup
                  value={aspectRatio}
                  onValueChange={(value) => setAspectRatio(value as AspectRatio)}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="original" id="original" />
                    <Label htmlFor="original">{t('original')}</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="4:3" id="4:3" />
                    <Label htmlFor="4:3">4:3</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="16:9" id="16:9" />
                    <Label htmlFor="16:9">16:9</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* 表示モード選択 */}
              <div className="space-y-2">
                <Label>{t('viewMode')}</Label>
                <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as ViewMode)}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="single">{t('singleEye')}</TabsTrigger>
                    <TabsTrigger value="full">{t('fullView')}</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              {/* 左右オフセット調整 */}
              <div className="space-y-4">
                <div>
                  <Label>{t('lrOffset')}: {lrOffset}px</Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t('lrOffsetDesc')}
                  </p>
                </div>
                <Slider
                  value={[lrOffset]}
                  onValueChange={handleOffsetChange}
                  min={-maxOffset}
                  max={maxOffset}
                  step={1}
                  className="w-full"
                />
                <div className="flex items-center gap-2">
                  <Label htmlFor="maxOffset" className="text-sm whitespace-nowrap">
                    {t('maxOffsetRange')}:
                  </Label>
                  <Input
                    id="maxOffset"
                    type="number"
                    value={maxOffset}
                    onChange={(e) => setMaxOffset(Math.max(100, parseInt(e.target.value) || 500))}
                    className="w-24"
                    min={100}
                    step={100}
                  />
                  <span className="text-sm text-muted-foreground">px</span>
                </div>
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
                      {t('dragToMove')}
                    </p>
                    <p className="text-sm text-muted-foreground text-center">
                      {t('dragHandles')}
                    </p>
                  </div>
                    {/* 自動プレビューの説明 */}
                <div className="text-center py-2">
                  <p className="text-sm text-muted-foreground">
                    {t('autoPreview')}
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
                  {t('step3')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* プレビュー画像 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="mb-2 block">{t('leftEye')}</Label>
                    <img
                      src={URL.createObjectURL(previewBlobs.left)}
                      alt="Left eye preview"
                      className="w-full rounded-lg border"
                    />
                  </div>
                  <div>
                    <Label className="mb-2 block">{t('rightEye')}</Label>
                    <img
                      src={URL.createObjectURL(previewBlobs.right)}
                      alt="Right eye preview"
                      className="w-full rounded-lg border"
                    />
                  </div>
                </div>

                {/* エクスポートボタン */}
                <Button
                  onClick={handleExport}
                  className="w-full"
                  size="lg"
                >
                  <Download className="mr-2 h-5 w-5" />
                  {t('exportImage')}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* フッター */}
        <footer className="mt-16 py-8 border-t border-border">
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold">{t('createYourOwn')}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t('madeWithManus')}<br />
              {t('aiHelps')}
            </p>
            <Button asChild size="lg" className="mt-4">
              <a href="https://manus.im/invitation/U1EVJ7PZ4GPWGME" target="_blank" rel="noopener noreferrer">
                {t('tryManus')}
              </a>
            </Button>
          </div>
        </footer>
      </div>
    </div>
  );
}
