'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  Video, 
  Image as ImageIcon, 
  Download, 
  Settings2, 
  Play, 
  Pause, 
  RefreshCw,
  X,
  ChevronRight,
  FileVideo,
  Layers
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import JSZip from 'jszip';

interface FrameData {
  id: number;
  url: string;
  timestamp: number;
}

export function VideoProcessor() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [frames, setFrames] = useState<FrameData[]>([]);
  const [interval, setIntervalValue] = useState(1); // seconds
  const [totalFrames, setTotalFrames] = useState(10);
  const [extractionMode, setExtractionMode] = useState<'interval' | 'count'>('interval');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      setVideoFile(file);
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      setFrames([]);
      setProgress(0);
      toast.success('Video uploaded successfully');
    } else if (file) {
      toast.error('Please upload a valid video file');
    }
  };

  const extractFrames = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsProcessing(true);
    setProgress(0);
    setFrames([]);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;

    const duration = video.duration;
    const extractedFrames: FrameData[] = [];
    
    let timestamps: number[] = [];
    if (extractionMode === 'interval') {
      for (let t = 0; t <= duration; t += interval) {
        timestamps.push(t);
      }
    } else {
      const step = duration / (totalFrames - 1);
      for (let i = 0; i < totalFrames; i++) {
        timestamps.push(i * step);
      }
    }

    // Ensure video is ready
    if (video.readyState < 2) {
      await new Promise((resolve) => {
        video.onloadeddata = resolve;
      });
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    for (let i = 0; i < timestamps.length; i++) {
      const time = timestamps[i];
      video.currentTime = time;

      await new Promise((resolve) => {
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked);
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const url = canvas.toDataURL('image/jpeg', 0.8);
          extractedFrames.push({
            id: i,
            url,
            timestamp: time
          });
          setProgress(Math.round(((i + 1) / timestamps.length) * 100));
          resolve(null);
        };
        video.addEventListener('seeked', onSeeked);
      });
    }

    setFrames(extractedFrames);
    setIsProcessing(false);
    toast.success(`Successfully extracted ${extractedFrames.length} frames`);
  };

  const downloadZip = async () => {
    if (frames.length === 0) return;

    const zip = new JSZip();
    const folder = zip.folder('frames');

    frames.forEach((frame, index) => {
      const base64Data = frame.url.replace(/^data:image\/(png|jpeg);base64,/, "");
      folder?.file(`frame_${index.toString().padStart(4, '0')}.jpg`, base64Data, { base64: true });
    });

    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const link = document.createElement('a');
    link.href = url;
    link.download = `frames_${videoFile?.name.split('.')[0] || 'sequence'}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Download started');
  };

  const reset = () => {
    setVideoFile(null);
    setVideoUrl(null);
    setFrames([]);
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <Layers className="w-10 h-10 text-primary" />
            FrameFlow
          </h1>
          <p className="text-muted-foreground mt-2">
            Professional video-to-image sequence extraction
          </p>
        </div>
        {videoFile && (
          <Button variant="outline" onClick={reset} className="w-fit">
            <RefreshCw className="w-4 h-4 mr-2" />
            Start Over
          </Button>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Controls & Preview */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="overflow-hidden border-2 border-muted">
            <CardHeader className="bg-muted/30">
              <CardTitle className="text-lg flex items-center gap-2">
                <Settings2 className="w-5 h-5" />
                Extraction Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {!videoFile ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-muted-foreground/20 rounded-xl p-12 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-muted/20 transition-colors group"
                >
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Upload className="w-8 h-8 text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="font-medium">Click to upload or drag and drop</p>
                    <p className="text-sm text-muted-foreground">MP4, WebM, or OGG (max 100MB)</p>
                  </div>
                  <Input 
                    ref={fileInputRef}
                    type="file" 
                    accept="video/*" 
                    className="hidden" 
                    onChange={handleFileChange}
                  />
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg">
                    <div className="w-10 h-10 rounded bg-primary/20 flex items-center justify-center">
                      <FileVideo className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{videoFile.name}</p>
                      <p className="text-xs text-muted-foreground">{(videoFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={reset}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-semibold">Extraction Mode</Label>
                      <div className="flex bg-muted p-1 rounded-md">
                        <button 
                          onClick={() => setExtractionMode('interval')}
                          className={`px-3 py-1 text-xs rounded-sm transition-all ${extractionMode === 'interval' ? 'bg-background shadow-sm font-medium' : 'text-muted-foreground'}`}
                        >
                          Interval
                        </button>
                        <button 
                          onClick={() => setExtractionMode('count')}
                          className={`px-3 py-1 text-xs rounded-sm transition-all ${extractionMode === 'count' ? 'bg-background shadow-sm font-medium' : 'text-muted-foreground'}`}
                        >
                          Total Count
                        </button>
                      </div>
                    </div>

                    {extractionMode === 'interval' ? (
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <Label>Every {interval} second(s)</Label>
                          <span className="text-xs font-mono text-muted-foreground">0.1s - 10s</span>
                        </div>
                        <Slider 
                          value={[interval]} 
                          min={0.1} 
                          max={10} 
                          step={0.1} 
                          onValueChange={([v]) => setIntervalValue(v)}
                        />
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <Label>{totalFrames} frames total</Label>
                          <span className="text-xs font-mono text-muted-foreground">2 - 100</span>
                        </div>
                        <Slider 
                          value={[totalFrames]} 
                          min={2} 
                          max={100} 
                          step={1} 
                          onValueChange={([v]) => setTotalFrames(v)}
                        />
                      </div>
                    )}
                  </div>

                  <Button 
                    className="w-full h-12 text-lg font-semibold" 
                    onClick={extractFrames}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                        Extracting...
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-5 h-5 mr-2" />
                        Generate Sequence
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {videoUrl && (
            <Card className="overflow-hidden border-2 border-muted">
              <CardHeader className="bg-muted/30 py-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  Video Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 bg-black aspect-video flex items-center justify-center relative group">
                <video 
                  ref={videoRef}
                  src={videoUrl} 
                  className="max-h-full w-full"
                  controls
                />
                <canvas ref={canvasRef} className="hidden" />
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="h-full flex flex-col border-2 border-muted min-h-[600px]">
            <CardHeader className="bg-muted/30 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <ImageIcon className="w-5 h-5" />
                  Image Sequence
                </CardTitle>
                <CardDescription>
                  {frames.length > 0 ? `${frames.length} frames extracted` : 'No frames extracted yet'}
                </CardDescription>
              </div>
              {frames.length > 0 && (
                <Button onClick={downloadZip} size="sm" className="gap-2">
                  <Download className="w-4 h-4" />
                  Download All (.zip)
                </Button>
              )}
            </CardHeader>
            <CardContent className="flex-1 p-0 relative">
              {isProcessing && (
                <div className="absolute inset-0 z-10 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center p-12 text-center">
                  <div className="w-full max-w-md space-y-4">
                    <div className="flex justify-between text-sm font-medium">
                      <span>Processing frames...</span>
                      <span>{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                    <p className="text-xs text-muted-foreground animate-pulse">
                      Seeking through video and capturing frames. This may take a moment depending on the video length.
                    </p>
                  </div>
                </div>
              )}

              {frames.length > 0 ? (
                <ScrollArea className="h-[500px] lg:h-[calc(100vh-350px)] p-6">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    <AnimatePresence mode="popLayout">
                      {frames.map((frame, idx) => (
                        <motion.div
                          key={frame.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.02 }}
                          className="group relative aspect-video bg-muted rounded-lg overflow-hidden border border-muted hover:border-primary/50 transition-colors"
                        >
                          <img 
                            src={frame.url} 
                            alt={`Frame ${frame.id}`} 
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-[10px] font-mono text-white bg-black/50 px-2 py-1 rounded">
                              {frame.timestamp.toFixed(2)}s
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </ScrollArea>
              ) : !isProcessing && (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-4 opacity-50">
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
                    <ImageIcon className="w-10 h-10" />
                  </div>
                  <div>
                    <p className="font-medium">No sequence generated</p>
                    <p className="text-sm">Upload a video and click "Generate Sequence" to begin</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Separator />

      <footer className="text-center text-sm text-muted-foreground pb-8">
        <p>© {new Date().getFullYear()} FrameFlow. All processing happens locally in your browser.</p>
      </footer>
    </div>
  );
}
