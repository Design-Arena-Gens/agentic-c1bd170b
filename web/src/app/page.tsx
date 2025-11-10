"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  loadImageFromFile,
  processPackshot,
  type ProcessOptions,
} from "@/lib/packshot";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [threshold, setThreshold] = useState(40);
  const [feather, setFeather] = useState(3);
  const [neckDepth, setNeckDepth] = useState(26);
  const [neckWidthFactor, setNeckWidthFactor] = useState(0.36);
  const [neckOpacity, setNeckOpacity] = useState(0.55);
  const [shadowBlur, setShadowBlur] = useState(20);
  const [shadowOffsetX, setShadowOffsetX] = useState(0);
  const [shadowOffsetY, setShadowOffsetY] = useState(18);
  const [shadowOpacity, setShadowOpacity] = useState(0.35);

  const options: ProcessOptions = useMemo(
    () => ({
      canvasMaxSize: 2000,
      bg: { threshold, feather },
      neck: { depth: neckDepth, widthFactor: neckWidthFactor, opacity: neckOpacity },
      shadow: { blur: shadowBlur, offsetX: shadowOffsetX, offsetY: shadowOffsetY, opacity: shadowOpacity },
    }),
    [threshold, feather, neckDepth, neckWidthFactor, neckOpacity, shadowBlur, shadowOffsetX, shadowOffsetY, shadowOpacity]
  );

  useEffect(() => {
    if (!file) return;
    void (async () => {
      setProcessing(true);
      setError(null);
      try {
        const img = await loadImageFromFile(file);
        const out = await processPackshot(img, options);
        const canvas = canvasRef.current!;
        canvas.width = out.width;
        canvas.height = out.height;
        const ctx = canvas.getContext("2d")!;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(out, 0, 0);
      } catch (e: any) {
        setError(e?.message || "B??d przetwarzania obrazu");
      } finally {
        setProcessing(false);
      }
    })();
  }, [file, options]);

  function onFileSelected(f: File | null) {
    setFile(f);
  }

  function onDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "packshot.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <main className="min-h-screen w-full bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900">Packshot: niewidoczny manekin (prz?d T-shirtu)</h1>
        <p className="mt-1 text-sm text-gray-600">
          Wgraj zdj?cie koszulki (prz?d), usu? t?o, dodaj efekt niewidocznego manekina oraz cie?. Pobierz PNG z przezroczysto?ci?.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <section className="md:col-span-2 rounded-lg border bg-white p-4 shadow-sm">
            <Dropzone onFileSelected={onFileSelected} disabled={processing} />

            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={onDownload}
                disabled={processing}
                className="rounded-md bg-black px-4 py-2 text-white disabled:opacity-50"
              >
                Pobierz PNG
              </button>
              {processing && <span className="text-sm text-gray-600">Przetwarzanie?</span>}
              {error && <span className="text-sm text-red-600">{error}</span>}
            </div>

            <div className="mt-4 overflow-auto rounded-md border bg-gray-100 p-2">
              <canvas ref={canvasRef} className="mx-auto block max-h-[75vh] w-auto"></canvas>
            </div>
          </section>

          <aside className="rounded-lg border bg-white p-4 shadow-sm">
            <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-gray-500">Ustawienia</h2>
            <div className="space-y-4">
              <Slider label={`Pr?g usuwania t?a (${threshold})`} min={0} max={120} step={1} value={threshold} onChange={setThreshold} />
              <Slider label={`Wyg?adzenie kraw?dzi (${feather}px)`} min={0} max={20} step={1} value={feather} onChange={setFeather} />
              <hr />
              <Slider label={`G??boko?? dekoltu (${neckDepth}px)`} min={8} max={160} step={1} value={neckDepth} onChange={setNeckDepth} />
              <Slider label={`Szeroko?? dekoltu (${Math.round(neckWidthFactor*100)}%)`} min={0.15} max={0.7} step={0.01} value={neckWidthFactor} onChange={setNeckWidthFactor} />
              <Slider label={`Intensywno?? wn?trza (${Math.round(neckOpacity*100)}%)`} min={0} max={1} step={0.01} value={neckOpacity} onChange={setNeckOpacity} />
              <hr />
              <Slider label={`Rozmycie cienia (${shadowBlur}px)`} min={0} max={60} step={1} value={shadowBlur} onChange={setShadowBlur} />
              <Slider label={`Przesuni?cie cienia X (${shadowOffsetX}px)`} min={-60} max={60} step={1} value={shadowOffsetX} onChange={setShadowOffsetX} />
              <Slider label={`Przesuni?cie cienia Y (${shadowOffsetY}px)`} min={-60} max={60} step={1} value={shadowOffsetY} onChange={setShadowOffsetY} />
              <Slider label={`Krycie cienia (${Math.round(shadowOpacity*100)}%)`} min={0} max={1} step={0.01} value={shadowOpacity} onChange={setShadowOpacity} />
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Slider({ label, min, max, step, value, onChange }: { label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-sm">
      <div className="mb-1 text-gray-700">{label}</div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
      />
    </label>
  );
}

function Dropzone({ onFileSelected, disabled }: { onFileSelected: (f: File | null) => void; disabled?: boolean }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);

  function onOpen() {
    inputRef.current?.click();
  }

  function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const f = files[0];
    if (!f.type.startsWith("image/")) return;
    onFileSelected(f);
  }

  return (
    <div
      className={
        "flex h-48 w-full cursor-pointer items-center justify-center rounded-md border-2 border-dashed " +
        (dragOver ? "border-black bg-gray-100" : "border-gray-300 bg-white")
      }
      onClick={onOpen}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        if (disabled) return;
        onFiles(e.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={disabled}
        onChange={(e) => onFiles(e.target.files)}
      />
      <div className="text-center text-gray-600">
        <div className="text-sm font-medium">Przeci?gnij i upu?? zdj?cie lub kliknij, aby wybra?</div>
        <div className="mt-1 text-xs">Obs?ugiwane formaty: JPG, PNG</div>
      </div>
    </div>
  );
}
