import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import type { Route } from "./+types/home";
import { useAuth } from "~/lib/auth";
import { httpClient } from "~/api/client";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { VideoTimeline } from "~/components/video/VideoTimeline";
import { SceneEditor } from "~/components/video/SceneEditor";
import { GlobalSettings } from "~/components/video/GlobalSettings";
import type { VideoConfig, Scene } from "~/types/video";
import { createEmptyConfig, createEmptyScene } from "~/types/video";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Video Gen" },
    { name: "description", content: "Video generation platform" },
  ];
}

const DRAFT_KEY = "video-gen-draft";

export default function Home() {
  const { user, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const [config, setConfig] = useState<VideoConfig>(createEmptyConfig);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/login", { replace: true });
    }
  }, [user, isLoading, navigate]);

  useEffect(() => {
    try {
      const draft = localStorage.getItem(DRAFT_KEY);
      if (draft) {
        const parsed = JSON.parse(draft) as VideoConfig;
        if (parsed.scenes && parsed.scenes.length > 0) {
          setConfig(parsed);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(config));
  }, [config]);

  const updateScene = useCallback(
    (index: number, scene: Scene) => {
      const newScenes = [...config.scenes];
      newScenes[index] = scene;
      setConfig({ ...config, scenes: newScenes });
    },
    [config, setConfig]
  );

  const addScene = useCallback(() => {
    setConfig({
      ...config,
      scenes: [...config.scenes, createEmptyScene()],
    });
    setSelectedIndex(config.scenes.length);
  }, [config, setConfig]);

  const deleteScene = useCallback(
    (index: number) => {
      if (config.scenes.length <= 1) return;
      const newScenes = config.scenes.filter((_, i) => i !== index);
      setConfig({ ...config, scenes: newScenes });
      if (selectedIndex >= newScenes.length) {
        setSelectedIndex(newScenes.length - 1);
      }
    },
    [config, setConfig, selectedIndex]
  );

  const reorderScenes = useCallback(
    (newScenes: Scene[]) => {
      setConfig({ ...config, scenes: newScenes });
    },
    [config, setConfig]
  );

  const handleGenerate = async () => {
    if (config.scenes.length === 0) {
      setMessage("Add at least one scene");
      return;
    }
    setGenerating(true);
    setMessage("");
    try {
      await httpClient.post("/api/v1/video-gen/generate", { config });
      setMessage("Job created! Check your jobs list.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to create job");
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveDraft = () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(config));
    setMessage("Draft saved");
  };

  const handleClearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setConfig(createEmptyConfig());
    setSelectedIndex(0);
    setMessage("Draft cleared");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const selectedScene = config.scenes[selectedIndex];
  const totalDuration = config.scenes.reduce((sum, s) => sum + s.duration, 0);

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border px-6 py-3 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Video Gen</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">{user.email}</span>
          <Button variant="ghost" size="sm" onClick={() => logout()}>
            Logout
          </Button>
        </div>
      </header>

      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Video Builder</h2>
            <p className="text-sm text-muted-foreground">
              {config.scenes.length} scenes • {totalDuration}s total
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleSaveDraft}>
              Save Draft
            </Button>
            <Button variant="outline" onClick={handleClearDraft}>
              Clear
            </Button>
            <Button variant="outline" onClick={() => setShowJson(!showJson)}>
              {showJson ? "Hide JSON" : "Show JSON"}
            </Button>
            <Button onClick={handleGenerate} disabled={generating}>
              {generating ? "Generating..." : "Generate Video"}
            </Button>
          </div>
        </div>

        {message && (
          <div className="mb-4 p-3 rounded-md bg-muted text-sm">{message}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <GlobalSettings config={config} onUpdate={setConfig} />

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <VideoTimeline
                  scenes={config.scenes}
                  selectedIndex={selectedIndex}
                  onSelect={setSelectedIndex}
                  onReorder={reorderScenes}
                  onAdd={addScene}
                />
              </CardContent>
            </Card>

            {showJson && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">JSON Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="text-xs text-muted-foreground overflow-auto max-h-96 p-4 bg-muted/50 rounded-md">
                    {JSON.stringify(config, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-1">
            {selectedScene && (
              <SceneEditor
                scene={selectedScene}
                sceneNumber={selectedIndex + 1}
                totalScenes={config.scenes.length}
                onUpdate={(s) => updateScene(selectedIndex, s)}
                onDelete={() => deleteScene(selectedIndex)}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}