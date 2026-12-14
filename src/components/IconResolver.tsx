import {
  Blocks,
  Braces,
  Cloud,
  Code2,
  Cpu,
  Database,
  Figma,
  Globe,
  Layers,
  Layout,
  Lock,
  Palette,
  Rocket,
  Server,
  Smartphone,
  Sparkles,
  Terminal,
  Wrench,
  Zap,
} from 'lucide-react';

export const AVAILABLE_ICON_NAMES = [
  'Code2',
  'Globe',
  'Layers',
  'Database',
  'Server',
  'Cloud',
  'Smartphone',
  'Layout',
  'Palette',
  'Figma',
  'Cpu',
  'Terminal',
  'Braces',
  'Blocks',
  'Lock',
  'Rocket',
  'Zap',
  'Wrench',
  'Sparkles',
] as const;

export function ResolveIcon({
  name,
  className = 'w-5 h-5',
}: {
  name?: string;
  className?: string;
}) {
  switch (name) {
    case 'Code2':
      return <Code2 className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    case 'Database':
      return <Database className={className} />;
    case 'Server':
      return <Server className={className} />;
    case 'Cloud':
      return <Cloud className={className} />;
    case 'Smartphone':
      return <Smartphone className={className} />;
    case 'Layout':
      return <Layout className={className} />;
    case 'Palette':
      return <Palette className={className} />;
    case 'Figma':
      return <Figma className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    case 'Terminal':
      return <Terminal className={className} />;
    case 'Braces':
      return <Braces className={className} />;
    case 'Blocks':
      return <Blocks className={className} />;
    case 'Lock':
      return <Lock className={className} />;
    case 'Rocket':
      return <Rocket className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Wrench':
      return <Wrench className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    default:
      return <Code2 className={className} />;
  }
}
