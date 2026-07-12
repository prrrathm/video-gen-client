import * as React from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { SceneBlock } from "./SceneBlock";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";
import type { Scene } from "~/types/video";

export interface VideoTimelineProps {
  scenes: Scene[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onReorder: (scenes: Scene[]) => void;
  onAdd: () => void;
}

interface SortableSceneBlockProps {
  scene: Scene;
  sceneNumber: number;
  isSelected: boolean;
  onClick: () => void;
}

function SortableSceneBlock({
  scene,
  sceneNumber,
  isSelected,
  onClick,
}: SortableSceneBlockProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: sceneNumber - 1 });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <SceneBlock
        sceneNumber={sceneNumber}
        subject={scene.subject}
        duration={scene.duration}
        isSelected={isSelected}
        onClick={onClick}
      />
    </div>
  );
}

export function VideoTimeline({
  scenes,
  selectedIndex,
  onSelect,
  onReorder,
  onAdd,
}: VideoTimelineProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over === null || active.id === over.id) return;
    const oldIndex = active.id as number;
    const newIndex = over.id as number;
    onReorder(arrayMove(scenes, oldIndex, newIndex));
  };

  return (
    <div className="relative">
      <div className="overflow-x-auto pb-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={scenes.map((_, i) => i)}
            strategy={horizontalListSortingStrategy}
          >
            <div className="flex gap-3 p-4 min-w-max">
              {scenes.map((scene, i) => (
                <SortableSceneBlock
                  key={i}
                  scene={scene}
                  sceneNumber={i + 1}
                  isSelected={i === selectedIndex}
                  onClick={() => onSelect(i)}
                />
              ))}
              <Button
                variant="outline"
                className="flex-shrink-0 w-48 h-28 rounded-lg border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 hover:bg-accent transition-all duration-200"
                onClick={onAdd}
              >
                <span className="text-2xl mr-2">+</span>
                <span className="text-sm text-muted-foreground">Add Scene</span>
              </Button>
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}