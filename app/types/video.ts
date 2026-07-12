export interface VideoConfig {
  resolution: string;
  aspect_ratio: string;
  scenes: Scene[];
  audio_events: AudioEvent[];
}

export interface Scene {
  subject: string;
  appearance: string;
  action: string;
  environment: {
    time_of_day: string;
    lighting: string;
    elements: string[];
  };
  camera: {
    lens_type: string;
    aperture: string;
    movement: string;
    shot: string;
  };
  mood: string;
  style: string;
  tone: string;
  visual_effects: {
    depth_of_field: string;
    focus: string;
  };
  duration: number;
}

export interface AudioEvent {
  time: number;
  type: "ambient" | "music" | "sound_effect";
  content: string;
  style?: string;
}

export const STYLE_OPTIONS = [
  "cinematic",
  "realistic",
  "anime",
  "3d_animation",
  "comic",
  "vintage",
  "fantasy",
  "horror",
  "documentary",
] as const;

export const MOVEMENT_OPTIONS = [
  "static",
  "pan_left",
  "pan_right",
  "tilt_up",
  "tilt_down",
  "dolly_in",
  "dolly_out",
  "tracking",
  "orbit",
  "jib_up",
  "jib_down",
  "crane",
  "steadicam",
  "handheld",
  "aerial",
] as const;

export const SHOT_OPTIONS = [
  "wide_angle",
  "medium",
  "close_up",
  "extreme_close_up",
  "aerial",
  "pov",
  "over_the_shoulder",
  "two_shot",
  "insert",
  "establishing",
] as const;

export const DEPTH_OF_FIELD_OPTIONS = ["none", "shallow", "deep", "rack"] as const;

export const AUDIO_TYPE_OPTIONS = ["ambient", "music", "sound_effect"] as const;

export const TIME_OF_DAY_OPTIONS = [
  "dawn",
  "sunrise",
  "morning",
  "noon",
  "afternoon",
  "sunset",
  "golden_hour",
  "dusk",
  "night",
  "midnight",
  "blue_hour",
] as const;

export const RESOLUTION_OPTIONS = ["720p", "1080p", "4k"] as const;

export const ASPECT_RATIO_OPTIONS = ["16:9", "9:16", "1:1", "4:3", "2.35:1"] as const;

export function createEmptyScene(): Scene {
  return {
    subject: "",
    appearance: "",
    action: "",
    environment: {
      time_of_day: "golden_hour",
      lighting: "soft, warm natural light",
      elements: [],
    },
    camera: {
      lens_type: "35mm",
      aperture: "f/1.4",
      movement: "static",
      shot: "wide_angle",
    },
    mood: "",
    style: "cinematic",
    tone: "",
    visual_effects: {
      depth_of_field: "none",
      focus: "",
    },
    duration: 5,
  };
}

export function createEmptyConfig(): VideoConfig {
  return {
    resolution: "1080p",
    aspect_ratio: "16:9",
    scenes: [createEmptyScene()],
    audio_events: [],
  };
}