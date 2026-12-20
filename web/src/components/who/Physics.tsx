"use client";
import { Children, useEffect, useRef, type ReactNode } from "react";
import Matter from "matter-js";

type Props = {
  children: ReactNode;
  gravity?: { x: number; y: number };
  density?: number;
  friction?: number;
  frictionAir?: number;
  mouse?: { stiffness: number; angularStiffness: number };
  className?: string;
};

/**
 * Port of the Framer "Physics" component used on /who-are-we (Matter.js).
 * Starts when 50% visible; children become rigid bodies at random positions,
 * fall under gravity inside 4 static walls and can be dragged.
 */
export function Physics({
  children,
  gravity = { x: 0, y: 1 },
  density = 0.001,
  friction = 0.1,
  frictionAir = 0.01,
  mouse = { stiffness: 0.5, angularStiffness: 0.1 },
  className,
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let stop: (() => void) | undefined;

    const start = () => {
      const { Engine, Bodies, Composite, Mouse, MouseConstraint, Runner } = Matter;
      const W = el.clientWidth;
      const H = el.clientHeight;
      const engine = Engine.create({ gravity });
      const T = 100;
      const wall = { isStatic: true, friction: 2 };
      Composite.add(engine.world, [
        Bodies.rectangle(W / 2, -T / 2, W, T, wall),
        Bodies.rectangle(W / 2, H + T / 2, W, T, wall),
        Bodies.rectangle(-T / 2, H / 2, T, H, wall),
        Bodies.rectangle(W + T / 2, H / 2, T, H, wall),
      ]);

      const pairs = items.current.flatMap((node) => {
        if (!node) return [];
        const w = node.offsetWidth;
        const h = node.offsetHeight;
        const x = Math.random() * Math.max(0, W - w);
        const y = Math.random() * Math.max(0, H - h);
        const body = Bodies.rectangle(x + w / 2, y + h / 2, w, h, { density, friction, frictionAir });
        Composite.add(engine.world, body);
        return [{ node, body }];
      });

      const m = Mouse.create(el);
      // Let the page scroll over the canvas (Framer removes the wheel listeners too).
      const mm = m as unknown as { mousewheel: EventListener };
      el.removeEventListener("wheel", mm.mousewheel);
      el.removeEventListener("mousewheel", mm.mousewheel);
      el.removeEventListener("DOMMouseScroll", mm.mousewheel);
      const mc = MouseConstraint.create(engine, { mouse: m, constraint: { stiffness: mouse.stiffness, angularStiffness: mouse.angularStiffness, render: { visible: false } } as Matter.IConstraintDefinition });
      Composite.add(engine.world, mc);
      const up = () => (m as unknown as { mouseup: (e: Event) => void }).mouseup(new MouseEvent("mouseup"));
      el.addEventListener("mouseleave", up);

      const runner = Runner.create();
      Runner.run(runner, engine);
      let raf = 0;
      const tick = () => {
        for (const { node, body } of pairs) {
          const v = body.vertices[0];
          node.style.visibility = "visible";
          node.style.left = `${v.x}px`;
          node.style.top = `${v.y}px`;
          node.style.transform = `translate(-50%, -50%) rotate(${body.angle}rad) translate(50%, 50%)`;
        }
        raf = requestAnimationFrame(tick);
      };
      tick();
      stop = () => {
        cancelAnimationFrame(raf);
        el.removeEventListener("mouseleave", up);
        Runner.stop(runner);
        Mouse.clearSourceEvents(m);
        Engine.clear(engine);
      };
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          start();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={box} className={`relative overflow-hidden ${className ?? ""}`} style={{ touchAction: "pan-y" }}>
      {Children.toArray(children).map((c, i) => (
        <div
          key={i}
          ref={(n) => {
            items.current[i] = n;
          }}
          className="absolute left-0 top-0 cursor-grab select-none"
          style={{ visibility: "hidden" }}
        >
          {c}
        </div>
      ))}
    </div>
  );
}
