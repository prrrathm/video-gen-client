import * as React from "react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Badge } from "~/components/ui/badge";
import { cn } from "~/lib/utils";
import type { VideoConfig, AudioEvent } from "~/types/video";
import {
  RESOLUTION_OPTIONS,
  ASPECT_RATIO_OPTIONS,
  AUDIO_TYPE_OPTIONS,
} from "~/types/video";

export interface GlobalSettingsProps {
  config: VideoConfig;
  onUpdate: (config: VideoConfig) => void;
}

export function GlobalSettings({ config, onUpdate }: GlobalSettingsProps) {
  const [newAudioTime, setNewAudioTime] = React.useState("0");
  const [newAudioType, setNewAudioType] = React.useState("ambient");
  const [newAudioContent, setNewAudioContent] = React.useState("");
  const [newAudioStyle, setNewAudioStyle] = React.useState("");

  const updateConfig = <K extends keyof VideoConfig>(
    field: K,
    value: VideoConfig[K]
  ) => {
    onUpdate({ ...config, [field]: value });
  };

  const addAudioEvent = () => {
    const event: AudioEvent = {
      time: parseFloat(newAudioTime) || 0,
      type: newAudioType as AudioEvent["type"],
      content: newAudioContent,
    };
    if (newAudioStyle.trim()) {
      event.style = newAudioStyle;
    }
    onUpdate({
      ...config,
      audio_events: [...config.audio_events, event],
    });
    setNewAudioContent("");
    setNewAudioStyle("");
  };

  const removeAudioEvent = (index: number) => {
    onUpdate({
      ...config,
      audio_events: config.audio_events.filter((_, i) => i !== index),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Global Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Resolution</Label>
            <Select
              value={config.resolution}
              onValueChange={(v) => updateConfig("resolution", v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RESOLUTION_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Aspect Ratio</Label>
            <Select
              value={config.aspect_ratio}
              onValueChange={(v) => updateConfig("aspect_ratio", v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ASPECT_RATIO_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Audio Events</Label>
          <div className="space-y-2">
            {config.audio_events.map((event, i) => (
              <div
                key={i}
                className="flex items-center gap-2 p-2 rounded-md bg-muted/50"
              >
                <span className="text-xs text-muted-foreground w-12">
                  {event.time}s
                </span>
                <Badge variant="outline" className="text-xs">
                  {event.type.replace(/_/g, " ")}
                </Badge>
                <span className="text-sm flex-1 truncate">{event.content}</span>
                {event.style && (
                  <Badge variant="secondary" className="text-xs">
                    {event.style}
                  </Badge>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => removeAudioEvent(i)}
                >
                  ×
                </Button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              type="number"
              min={0}
              step={0.1}
              value={newAudioTime}
              onChange={(e) => setNewAudioTime(e.target.value)}
              className="w-20"
              placeholder="Time"
            />
            <Select value={newAudioType} onValueChange={setNewAudioType}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AUDIO_TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt.replace(/_/g, " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              value={newAudioContent}
              onChange={(e) => setNewAudioContent(e.target.value)}
              placeholder="Content description"
            />
            <Input
              value={newAudioStyle}
              onChange={(e) => setNewAudioStyle(e.target.value)}
              placeholder="Style (optional)"
              className="w-40"
            />
            <Button type="button" variant="outline" size="sm" onClick={addAudioEvent}>
              Add
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}