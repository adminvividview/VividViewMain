"use client";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import { Suspense } from "react";

/** Shared R3F canvas wrapper: capped DPR, transparent background, client-only. */
export function Scene({ children, ...props }: CanvasProps) {
  return (
    <Canvas dpr={[1, 2]} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} {...props}>
      <Suspense fallback={null}>{children}</Suspense>
    </Canvas>
  );
}
