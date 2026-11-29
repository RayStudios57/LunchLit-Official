import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Radio, Headphones, ExternalLink, Sparkles, Volume2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export interface LofiStation {
  id: string;
  name: string;
  description: string;
  emoji: string;
}

export const LOFI_STATIONS: LofiStation[] = [
  {
    id: 'jfKfPfyJRdk',
    name: 'Focus Study Beats: 24/7 Chill',
    description: 'Continuous 24/7 lo-fi chill beats to relax, study, and maintain deep focus',
    emoji: '☕',
  },
  {
    id: 'rUxyKA_-Db4',
    name: 'Ambient Relax: Deep Focus Beats',
    description: 'Mellow, soft ambient rhythms for calming deep focus and homework sessions',
    emoji: '🌙',
  },
  {
    id: '4xDzrJKXOOY',
    name: 'Synthwave Chill: Upbeat Focus',
    description: 'Retro synthwave chill rhythms for energetic problem solving',
    emoji: '🌆',
  },
  {
    id: '4oStw0r33so',
    name: 'Peaceful Piano: Relaxing Solo Piano',
    description: 'Gentle classical & modern piano melodies with zero vocals',
    emoji: '🎹',
  },
];

export function LofiGirlPlayer() {
  const [isEnabled, setIsEnabled] = useState(() => {
    try {
      return localStorage.getItem('lunchlit_lofi_girl_enabled') === 'true';
    } catch {
      return false;
    }
  });

  const [stationId, setStationId] = useState<string>(() => {
    try {
      return localStorage.getItem('lunchlit_lofi_girl_station') || LOFI_STATIONS[0].id;
    } catch {
      return LOFI_STATIONS[0].id;
    }
  });

  const toggleEnabled = (checked: boolean) => {
    setIsEnabled(checked);
    try {
      localStorage.setItem('lunchlit_lofi_girl_enabled', String(checked));
    } catch {}
  };

  const changeStation = (id: string) => {
    setStationId(id);
    try {
      localStorage.setItem('lunchlit_lofi_girl_station', id);
    } catch {}
  };

  const currentStation = LOFI_STATIONS.find((s) => s.id === stationId) || LOFI_STATIONS[0];

  return (
    <div className="space-y-3 p-3.5 rounded-xl bg-card border border-border/80 shadow-sm transition-all">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center">
            <Headphones className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-xs sm:text-sm text-foreground flex items-center gap-1.5">
                Study Beats Radio
                <Badge variant="secondary" className="text-[10px] bg-pink-500/15 text-pink-600 dark:text-pink-400 border-pink-500/30">
                  Live Radio
                </Badge>
              </span>
              {isEnabled && (
                <span className="flex items-center gap-0.5 h-3">
                  <span className="w-0.5 h-2 bg-pink-500 animate-pulse" />
                  <span className="w-0.5 h-3.5 bg-pink-500 animate-pulse delay-75" />
                  <span className="w-0.5 h-2 bg-pink-500 animate-pulse delay-150" />
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Continuous 24/7 stream • beats to relax &amp; study to
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Switch checked={isEnabled} onCheckedChange={toggleEnabled} />
        </div>
      </div>

      {/* Stream Controls & Live Embed */}
      {isEnabled && (
        <div className="space-y-3 pt-2 border-t border-border/50 animate-fade-down">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <Select value={stationId} onValueChange={changeStation}>
              <SelectTrigger className="h-8 text-xs bg-background flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LOFI_STATIONS.map((station) => (
                  <SelectItem key={station.id} value={station.id} className="text-xs">
                    {station.emoji} {station.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs gap-1 px-2.5 shrink-0 text-muted-foreground hover:text-foreground"
              asChild
            >
              <a
                href={`https://www.youtube.com/watch?v=${currentStation.id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Open Stream</span>
                <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>
            </Button>
          </div>

          {/* Embedded Study Radio Player */}
          <div className="relative overflow-hidden rounded-xl border border-border/80 bg-black/90 shadow-md aspect-video sm:h-52 w-full">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${currentStation.id}?autoplay=1&enablejsapi=1&origin=${encodeURIComponent(typeof window !== 'undefined' ? window.location.origin : '')}`}
              title={currentStation.name}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-muted-foreground px-1">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-pink-500" />
              Playing: <strong className="text-foreground">{currentStation.name}</strong>
            </span>
            <span className="text-[10px]">Use player controls for volume</span>
          </div>
        </div>
      )}
    </div>
  );
}
export const StudyRadioPlayer = LofiGirlPlayer;
export default LofiGirlPlayer;

