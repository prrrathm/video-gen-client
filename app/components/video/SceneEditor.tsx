import * as React from "react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Textarea } from "~/components/ui/textarea";
import { Badge } from "~/components/ui/badge";
import { cn } from "~/lib/utils";
import type { Scene } from "~/types/video";
import {
  STYLE_OPTIONS,
  MOVEMENT_OPTIONS,
  SHOT_OPTIONS,
  DEPTH_OF_FIELD_OPTIONS,
  TIME_OF_DAY_OPTIONS,
} from "~/types/video";

export interface SceneEditorProps {
  scene: Scene;
  sceneNumber: number;
  totalScenes: number;
  onUpdate: (scene: Scene) => void;
  onDelete: () => void;
}

export function SceneEditor({
  scene,
  sceneNumber,
  totalScenes,
  onUpdate,
  onDelete,
}: SceneEditorProps) {
  const [newElement, setNewElement] = React.useState("");

  const updateField = <K extends keyof Scene>(
    field: K,
    value: Scene[K]
  ) => {
    onUpdate({ ...scene, [field]: value });
  };

  const updateNested = (
    outer: "environment" | "camera" | "visual_effects",
    inner: string,
    value: string | number
  ) => {
    const current = scene[outer] as Record<string, unknown>;
    onUpdate({
      ...scene,
      [outer]: {
        ...current,
        [inner]: value,
      },
    });
  };

  const addElement = () => {
    if (newElement.trim()) {
      onUpdate({
        ...scene,
        environment: {
          ...scene.environment,
          elements: [...scene.environment.elements, newElement.trim()],
        },
      });
      setNewElement("");
    }
  };

  const removeElement = (index: number) => {
    onUpdate({
      ...scene,
      environment: {
        ...scene.environment,
        elements: scene.environment.elements.filter((_, i) => i !== index),
      },
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addElement();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Scene {sceneNumber}</h3>
        <Button variant="destructive" size="sm" onClick={onDelete} disabled={totalScenes <= 1}>
          Delete Scene
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Subject & Action</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={scene.subject}
                onChange={(e) => updateField("subject", e.target.value)}
                placeholder="A young woman with flowing hair"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="appearance">Appearance</Label>
              <Input
                id="appearance"
                value={scene.appearance}
                onChange={(e) => updateField("appearance", e.target.value)}
                placeholder="White flowing dress, elegant"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="action">Action</Label>
            <Textarea
              id="action"
              value={scene.action}
              onChange={(e) => updateField("action", e.target.value)}
              placeholder="Walking slowly along the shoreline"
              rows={2}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="duration">Duration (seconds)</Label>
            <Input
              id="duration"
              type="number"
              min={1}
              max={30}
              value={scene.duration}
              onChange={(e) => updateField("duration", parseInt(e.target.value) || 1)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Environment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Time of Day</Label>
              <Select
                value={scene.environment.time_of_day}
                onValueChange={(v) => updateNested("environment", "time_of_day", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIME_OF_DAY_OPTIONS.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lighting">Lighting</Label>
              <Input
                id="lighting"
                value={scene.environment.lighting}
                onChange={(e) => updateNested("environment", "lighting", e.target.value)}
                placeholder="Soft, warm orange light"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Elements</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {scene.environment.elements.map((el, i) => (
                <Badge
                  key={i}
                  variant="secondary"
                  className="cursor-pointer hover:bg-destructive/20"
                  onClick={() => removeElement(i)}
                >
                  {el} ×
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newElement}
                onChange={(e) => setNewElement(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Add element..."
              />
              <Button type="button" variant="outline" size="sm" onClick={addElement}>
                Add
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Camera</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="lens">Lens Type</Label>
              <Input
                id="lens"
                value={scene.camera.lens_type}
                onChange={(e) => updateNested("camera", "lens_type", e.target.value)}
                placeholder="35mm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="aperture">Aperture</Label>
              <Input
                id="aperture"
                value={scene.camera.aperture}
                onChange={(e) => updateNested("camera", "aperture", e.target.value)}
                placeholder="f/1.4"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Movement</Label>
              <Select
                value={scene.camera.movement}
                onValueChange={(v) => updateNested("camera", "movement", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MOVEMENT_OPTIONS.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Shot</Label>
              <Select
                value={scene.camera.shot}
                onValueChange={(v) => updateNested("camera", "shot", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SHOT_OPTIONS.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Style & Mood</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Style</Label>
              <Select
                value={scene.style}
                onValueChange={(v) => updateField("style", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STYLE_OPTIONS.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mood">Mood</Label>
              <Input
                id="mood"
                value={scene.mood}
                onChange={(e) => updateField("mood", e.target.value)}
                placeholder="Peaceful, serene"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="tone">Tone</Label>
            <Input
              id="tone"
              value={scene.tone}
              onChange={(e) => updateField("tone", e.target.value)}
              placeholder="Natural, calm, without dramatic effects"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Visual Effects</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Depth of Field</Label>
            <Select
              value={scene.visual_effects.depth_of_field}
              onValueChange={(v) => updateNested("visual_effects", "depth_of_field", v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DEPTH_OF_FIELD_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt.replace(/_/g, " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="focus">Focus</Label>
            <Input
              id="focus"
              value={scene.visual_effects.focus}
              onChange={(e) => updateNested("visual_effects", "focus", e.target.value)}
              placeholder="Sharp on subject, blurred background"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}