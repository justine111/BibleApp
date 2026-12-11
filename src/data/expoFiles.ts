export interface ExpoProjectFile {
  path: string;
  content: string;
  category: 'Root' | 'Screens' | 'Components' | 'Hooks & Context' | 'Data';
}

const rawModules = import.meta.glob('../../expo-app/**/*', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function classifyFile(cleanPath: string): ExpoProjectFile['category'] {
  if (cleanPath.includes('/screens/')) return 'Screens';
  if (cleanPath.includes('/components/')) return 'Components';
  if (cleanPath.includes('/hooks/') || cleanPath.includes('/context/')) return 'Hooks & Context';
  if (cleanPath.includes('/data/')) return 'Data';
  return 'Root';
}

export const EXPO_PROJECT_FILES: ExpoProjectFile[] = Object.entries(rawModules)
  .map(([rawPath, content]) => {
    const cleanPath = rawPath.replace(/^(\.\.\/)+expo-app\//, '');
    return {
      path: cleanPath,
      content,
      category: classifyFile(cleanPath),
    };
  })
  .sort((a, b) => a.path.localeCompare(b.path));
