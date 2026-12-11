import { useState } from 'react';
import { Copy, Check, Download, FileCode2, Terminal } from 'lucide-react';
import { EXPO_PROJECT_FILES } from '../data/expoFiles';
import { buildZipBlob } from '../utils/zipBuilder';
import { ThemeMode } from '../data/bibleCatalog';

interface ExpoCodeViewProps {
  themeMode: ThemeMode;
}

export function ExpoCodeView({ themeMode }: ExpoCodeViewProps) {
  const [selectedPath, setSelectedPath] = useState(
    EXPO_PROJECT_FILES[0]?.path || 'App.js'
  );
  const [copied, setCopied] = useState(false);

  const activeFile =
    EXPO_PROJECT_FILES.find((f) => f.path === selectedPath) || EXPO_PROJECT_FILES[0];

  const handleDownloadZip = () => {
    const blob = buildZipBlob(
      EXPO_PROJECT_FILES.map((f) => ({ path: `selah-bible-expo/${f.path}`, content: f.content }))
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'selah-bible-expo-js.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyFile = () => {
    if (!activeFile) return;
    navigator.clipboard?.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const cardSurface =
    themeMode === 'sepia'
      ? 'bg-[#FBF6EA] border-[#DFD1B4] text-[#2C2217]'
      : 'bg-white dark:bg-[#17191E] border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100';

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl border p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 ${cardSurface}`}>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
            <span>React Native Expo SDK 52</span>
            <span aria-hidden="true">·</span>
            <span>Pure JavaScript (.js)</span>
            <span aria-hidden="true">·</span>
            <span>Functional Components & Hooks</span>
          </div>
          <h1 className="font-display text-2xl font-semibold">
            Expo React Native Project Source
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-300 max-w-2xl">
            Includes <span className="font-mono-code text-xs">expo-video</span> per story,{' '}
            <span className="font-mono-code text-xs">expo-av</span> +{' '}
            <span className="font-mono-code text-xs">expo-speech</span> chapter narration,{' '}
            <span className="font-mono-code text-xs">AsyncStorage</span> persistence, highlights,
            notes, and reading plans.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          className="min-h-[46px] px-5 rounded-xl bg-[#8C5327] hover:bg-[#74431E] dark:bg-[#D4A359] dark:hover:bg-[#C28F42] text-white dark:text-stone-950 font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Download Expo JS (.zip)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-5 items-start">
        <aside className={`rounded-2xl border p-3 space-y-1 ${cardSurface}`}>
          <p className="px-3 py-2 text-xs font-semibold text-stone-500 dark:text-stone-400 tabular-nums">
            {EXPO_PROJECT_FILES.length} Project Files
          </p>
          <div className="max-h-[540px] overflow-y-auto space-y-1">
            {EXPO_PROJECT_FILES.map((file) => {
              const active = file.path === activeFile?.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-left text-xs font-mono-code flex items-center gap-2 transition-colors ${
                    active
                      ? 'bg-[#8C5327]/12 dark:bg-[#D4A359]/18 text-[#8C5327] dark:text-[#D4A359] font-semibold'
                      : 'hover:bg-stone-100 dark:hover:bg-stone-800/70'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{file.path}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="rounded-2xl border border-stone-800 bg-[#111317] text-stone-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-stone-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Terminal className="w-4 h-4 text-[#D4A359] shrink-0" />
              <span className="font-mono-code text-xs truncate">{activeFile?.path}</span>
            </div>
            <button
              type="button"
              onClick={handleCopyFile}
              className="min-h-[38px] px-3 rounded-lg border border-stone-700 hover:bg-stone-800 text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy File'}</span>
            </button>
          </div>

          <pre className="p-4 sm:p-5 overflow-x-auto max-h-[540px] text-xs font-mono-code leading-relaxed text-stone-200">
            <code>{activeFile?.content || ''}</code>
          </pre>
        </div>
      </div>

      <div className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardSurface}`}>
        <div className="space-y-1">
          <p className="text-sm font-semibold">Run Locally with Expo</p>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Extract the zip or open the <span className="font-mono-code">expo-app</span> directory, install packages, and scan the QR code in Expo Go.
          </p>
        </div>
        <code className="px-4 py-2.5 rounded-xl bg-stone-900 text-stone-100 font-mono-code text-xs whitespace-nowrap">
          cd expo-app &amp;&amp; npm install &amp;&amp; npx expo start
        </code>
      </div>
    </div>
  );
}
