import React from 'react';
import {
  Activity,
  Bot,
  Cloud,
  Container,
  Database,
  Download,
  Eye,
  Film,
  Flame,
  Folder,
  Globe,
  HardDriveDownload,
  Layers,
  Lock,
  Play,
  Radar,
  Server,
  ShieldCheck,
  Sparkles,
  Star,
  Subtitles,
  Terminal,
  TrendingUp,
  Tv,
  Wrench,
} from 'lucide-react';

export const ACCENT_PRESETS = [
  { id: 'amber', name: 'Ambre', rgb: '251 191 36', hex: '#fbbf24' },
  { id: 'emerald', name: 'Émeraude', rgb: '52 211 153', hex: '#34d399' },
  { id: 'sky', name: 'Cyan', rgb: '56 189 248', hex: '#38bdf8' },
  { id: 'violet', name: 'Violet', rgb: '167 139 250', hex: '#a78bfa' },
  { id: 'rose', name: 'Corail', rgb: '251 113 133', hex: '#fb7185' },
  { id: 'zinc', name: 'Platine', rgb: '228 228 231', hex: '#e4e4e7' },
];

export const WALLPAPER_PRESETS = [
  {
    id: 'mesh-obsidian',
    name: 'Obsidienne Mesh',
    tag: 'Natif',
    kind: 'mesh',
    meshClass: 'bg-mesh-obsidian',
    preview: 'radial-gradient(ellipse at 20% 20%, rgba(251,191,36,0.38), transparent 60%), radial-gradient(ellipse at 82% 30%, rgba(56,189,248,0.28), transparent 58%), radial-gradient(ellipse at 60% 90%, rgba(139,92,246,0.32), transparent 60%), #09080c',
  },
  {
    id: 'mesh-aurora',
    name: 'Aurore Émeraude',
    tag: 'Natif',
    kind: 'mesh',
    meshClass: 'bg-mesh-aurora',
    preview: 'radial-gradient(ellipse at 20% 20%, rgba(16,185,129,0.36), transparent 60%), radial-gradient(ellipse at 85% 28%, rgba(6,182,212,0.30), transparent 58%), radial-gradient(ellipse at 50% 92%, rgba(99,102,241,0.28), transparent 60%), #070b0d',
  },
  {
    id: 'mesh-carbon',
    name: 'Carbone OLED',
    tag: 'Natif',
    kind: 'mesh',
    meshClass: 'bg-mesh-carbon',
    preview: 'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.10), transparent 55%), linear-gradient(180deg, #0b0b0e 0%, #050507 100%)',
  },
  {
    id: 'obsidian-ribbon',
    name: 'Ruban Ambré 3D',
    tag: '3D Abstraction',
    url: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=2560&q=85',
    brightness: '0.68',
    tint: 'from-stone-950/65 via-[#0e0c14]/45 to-stone-950/75',
    radial: 'radial-gradient(ellipse at top left, rgba(217,119,6,0.14), transparent 55%), radial-gradient(ellipse at bottom right, rgba(168,85,247,0.10), transparent 55%)',
  },
  {
    id: 'obsidian-waves-1',
    name: "Soie d'Obsidienne",
    tag: '3D Abstraction',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=2560&q=85',
    brightness: '0.64',
    tint: 'from-stone-950/65 via-[#0e0c14]/45 to-stone-950/75',
    radial: 'radial-gradient(ellipse at top left, rgba(217,119,6,0.12), transparent 55%), radial-gradient(ellipse at bottom right, rgba(56,189,248,0.10), transparent 55%)',
  },
  {
    id: 'liquid-smoke',
    name: 'Volutes Noires 3D',
    tag: '3D Abstraction',
    url: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=2560&q=85',
    brightness: '0.62',
    tint: 'from-stone-950/70 via-[#101014]/50 to-stone-950/80',
    radial: 'radial-gradient(ellipse at top left, rgba(255,255,255,0.08), transparent 55%), radial-gradient(ellipse at bottom right, rgba(168,85,247,0.08), transparent 55%)',
  },
  {
    id: 'minimal-dark',
    name: 'Anthracite Satiné',
    tag: 'Minimaliste',
    url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=2560&q=85',
    brightness: '0.66',
    tint: 'from-stone-950/70 via-[#111115]/50 to-stone-950/80',
    radial: 'radial-gradient(ellipse at top left, rgba(255,255,255,0.06), transparent 55%), radial-gradient(ellipse at bottom right, rgba(120,119,198,0.08), transparent 55%)',
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Nocturne',
    tag: 'Néon & Cyber',
    url: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=2560&q=85',
    brightness: '0.58',
    tint: 'from-stone-950/68 via-[#0c0d18]/48 to-stone-950/76',
    radial: 'radial-gradient(ellipse at top left, rgba(168,85,247,0.15), transparent 55%), radial-gradient(ellipse at bottom right, rgba(6,182,212,0.12), transparent 55%)',
  },
  {
    id: 'nebula',
    name: 'Nébuleuse Cosmique',
    tag: 'Cosmos',
    url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=2560&q=85',
    brightness: '0.58',
    tint: 'from-stone-950/68 via-[#0b0c18]/50 to-stone-950/76',
    radial: 'radial-gradient(ellipse at top left, rgba(99,102,241,0.15), transparent 55%), radial-gradient(ellipse at bottom right, rgba(236,72,153,0.12), transparent 55%)',
  },
  {
    id: 'loft',
    name: 'Architecture Tamisée',
    tag: 'Architecture',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2560&q=85',
    brightness: '0.48',
    tint: 'from-stone-950/72 via-[#121118]/60 to-stone-950/78',
    radial: 'radial-gradient(ellipse at top left, rgba(217,119,6,0.16), transparent 55%), radial-gradient(ellipse at bottom right, rgba(56,189,248,0.12), transparent 55%)',
  },
];

export const DEFAULT_SHORTCUTS = [
  { id: 'portfolio', name: 'Portfolio', category: 'Site personnel', url: 'https://carretey-tristan.dev/', brand: 'portfolio' },
  { id: 'github', name: 'GitHub', category: 'Dépôts & code', url: 'https://github.com/carretey-tristan', brand: 'github' },
  { id: 'youtube', name: 'YouTube', category: 'Vidéos', url: 'https://www.youtube.com', brand: 'youtube' },
  { id: 'netflix', name: 'Netflix', category: 'Films & Séries', url: 'https://www.netflix.com', brand: 'netflix' },
  { id: 'crunchyroll', name: 'Crunchy', category: 'Animés', url: 'https://www.crunchyroll.com', brand: 'crunchyroll' },
  { id: 'twitch', name: 'Twitch', category: 'Live Stream', url: 'https://www.twitch.tv', brand: 'twitch' },
  { id: 'apple-music', name: 'Music', category: 'Apple Music', url: 'https://music.apple.com', brand: 'apple-music' },
  { id: 'biome', name: 'Biome', category: 'ENT Unilim', url: 'https://biome.unilim.fr/', brand: 'biome' },
  { id: 'gmail', name: 'Gmail', category: 'Google Mail', url: 'https://mail.google.com', brand: 'gmail' },
  { id: 'proton', name: 'Proton', category: 'Mail Sécurisé', url: 'https://mail.proton.me', brand: 'proton' },
];

export const SHORTCUT_ICONS = {
  portfolio: {
    bg: 'bg-amber-500/15 border-amber-400/30 text-stone-100',
    svg: (
      <svg viewBox="0 0 64 64" className="w-4 h-4">
        <path
          d="M8 20h18M17 20v24M46.8 24.2A11 11 0 1 0 46.8 39.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="53.5" cy="41.5" r="3.6" fill="#f5a524" />
      </svg>
    ),
  },
  github: {
    bg: 'bg-zinc-200/12 border-zinc-300/25 text-white',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
      </svg>
    ),
  },
  youtube: {
    bg: 'bg-red-500/15 border-red-500/25 text-red-500',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  netflix: {
    bg: 'bg-red-600/15 border-red-600/30 text-red-500',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M5.5 1.5h3.8v21l-3.8.6z" fillOpacity="0.68" />
        <path d="M14.7 1.5h3.8v21.6l-3.8-.6z" fillOpacity="0.68" />
        <path d="M5.5 1.5h3.8l9.2 21.6h-3.8z" />
      </svg>
    ),
  },
  crunchyroll: {
    bg: 'bg-orange-500/15 border-orange-500/30 text-orange-400',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M20.76 8.78A9.8 9.8 0 1 0 17.46 19.78A8.2 8.2 0 1 1 20.76 8.78Z" />
        <path d="M16.28 7.63A5.6 5.6 0 1 0 19.28 11.15A2.4 2.4 0 0 1 16.28 7.63Z" />
      </svg>
    ),
  },
  twitch: {
    bg: 'bg-purple-500/15 border-purple-500/25 text-purple-300',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
      </svg>
    ),
  },
  'apple-music': {
    bg: 'bg-rose-500/15 border-rose-500/30 text-rose-400',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M19.5 3.1L9.6 5.3c-.64.14-1.1.71-1.1 1.37v9.18a3.25 3.25 0 1 0 1.95 2.98V9.65l7.55-1.66v5.36a3.25 3.25 0 1 0 1.95 2.98V4.45c0-.85-.78-1.53-1.45-1.35z" />
      </svg>
    ),
  },
  biome: {
    bg: 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    ),
  },
  gmail: {
    bg: 'bg-red-500/15 border-red-500/25 text-red-400',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
      </svg>
    ),
  },
  proton: {
    bg: 'bg-violet-500/15 border-violet-400/30 text-violet-300',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M2 5.6A2.1 2.1 0 0 1 5.4 4l6.6 5.4L18.6 4A2.1 2.1 0 0 1 22 5.6v12.3a2.1 2.1 0 0 1-2.1 2.1H4.1A2.1 2.1 0 0 1 2 17.9V5.6z" fillOpacity="0.32" />
        <path d="M2 5.6A2.1 2.1 0 0 1 5.4 4l6.6 5.4 2.5-2.05-3.2 4.35a1.6 1.6 0 0 1-2.25.25L2 6.3V5.6z" />
        <path d="M18.6 4A2.1 2.1 0 0 1 22 5.6v12.3a2.1 2.1 0 0 1-2.1 2.1h-2.7V8.75L18.6 4z" fillOpacity="0.82" />
      </svg>
    ),
  },
  discord: {
    bg: 'bg-indigo-500/15 border-indigo-400/25 text-indigo-300',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
      </svg>
    ),
  },
  spotify: {
    bg: 'bg-emerald-500/15 border-emerald-400/25 text-emerald-400',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.72 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
      </svg>
    ),
  },
  linkedin: {
    bg: 'bg-sky-500/15 border-sky-400/25 text-sky-400',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
};

export function resolveShortcutBrand(shortcut) {
  if (shortcut?.brand && SHORTCUT_ICONS[shortcut.brand]) return shortcut.brand;
  try {
    const host = new URL(shortcut?.url || '').hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'carretey-tristan.dev') return 'portfolio';
    if (host === 'github.com' || host.endsWith('.github.com')) return 'github';
    if (host === 'youtube.com' || host === 'youtu.be' || host.endsWith('.youtube.com')) return 'youtube';
    if (host === 'netflix.com' || host.endsWith('.netflix.com')) return 'netflix';
    if (host === 'crunchyroll.com' || host.endsWith('.crunchyroll.com')) return 'crunchyroll';
    if (host === 'twitch.tv' || host.endsWith('.twitch.tv')) return 'twitch';
    if (host === 'music.apple.com') return 'apple-music';
    if (host === 'biome.unilim.fr') return 'biome';
    if (host === 'mail.google.com') return 'gmail';
    if (host === 'proton.me' || host.endsWith('.proton.me')) return 'proton';
    if (host === 'discord.com' || host === 'discord.gg') return 'discord';
    if (host === 'spotify.com' || host.endsWith('.spotify.com')) return 'spotify';
    if (host === 'linkedin.com' || host.endsWith('.linkedin.com')) return 'linkedin';
  } catch {}
  return null;
}

export const CATEGORY_ICONS = [
  { id: 'media', label: 'Média', icon: Tv },
  { id: 'downloads', label: 'Téléchargement', icon: Download },
  { id: 'automation', label: 'Automatisation', icon: Bot },
  { id: 'tools', label: 'Outils', icon: Wrench },
  { id: 'folder', label: 'Dossier', icon: Folder },
  { id: 'server', label: 'Serveur', icon: Server },
  { id: 'shield', label: 'Sécurité', icon: ShieldCheck },
  { id: 'globe', label: 'Réseau', icon: Globe },
  { id: 'film', label: 'Cinéma', icon: Film },
  { id: 'database', label: 'Données', icon: Database },
  { id: 'terminal', label: 'Console', icon: Terminal },
  { id: 'activity', label: 'Monitoring', icon: Activity },
  { id: 'layers', label: 'Stack', icon: Layers },
  { id: 'star', label: 'Essentiel', icon: Star },
];

export function getCategoryIcon(iconId) {
  return CATEGORY_ICONS.find(entry => entry.id === iconId)?.icon || Folder;
}

export const SERVICE_CATEGORIES = [
  { id: 'media', label: 'Media Server', iconId: 'media', icon: Tv },
  { id: 'downloads', label: 'Téléchargements', iconId: 'downloads', icon: Download },
  { id: 'automation', label: 'Automatisation', iconId: 'automation', icon: Bot },
  { id: 'tools', label: 'Tools', iconId: 'tools', icon: Wrench },
];

export const INITIAL_SERVICES = [
  {
    id: 'jellyfin',
    name: 'Jellyfin',
    subtitle: 'Streaming Vidéo (CineTristan)',
    category: 'Media Server',
    url: 'https://jellyfin.carretey-tristan.dev',
    port: '8096',
    iconType: 'jellyfin',
    accentBg: 'bg-violet-500/15 border-violet-400/25 text-violet-300',
    accentGlow: 'rgba(139, 92, 246, 0.14)',
    stats: [
      { label: 'FLUX ACTIFS', value: '—' },
      { label: 'FILMS', value: '—' },
      { label: 'SÉRIES', value: '—' },
    ],
  },
  {
    id: 'jellyseerr',
    name: 'Jellyseerr',
    subtitle: 'Demandes de contenu',
    category: 'Media Server',
    url: 'https://jellyseerr.carretey-tristan.dev/',
    port: '5055',
    iconType: 'jellyseerr',
    accentBg: 'bg-indigo-500/15 border-indigo-400/25 text-indigo-300',
    accentGlow: 'rgba(99, 102, 241, 0.14)',
    stats: [
      { label: 'PENDING', value: '—' },
      { label: 'APPROVED', value: '—' },
      { label: 'AVAILABLE', value: '—' },
    ],
  },
  {
    id: 'qbittorrent',
    name: 'qBittorrent',
    subtitle: 'Client Torrent (via VPN)',
    category: 'Téléchargements',
    url: 'https://torrent.carretey-tristan.dev',
    port: '8080',
    iconType: 'qbittorrent',
    accentBg: 'bg-sky-500/15 border-sky-400/25 text-sky-300',
    accentGlow: 'rgba(56, 189, 248, 0.14)',
    stats: [
      { label: 'LEECH', value: '—' },
      { label: 'DOWNLOAD', value: '—' },
      { label: 'SEED', value: '—' },
      { label: 'UPLOAD', value: '—' },
    ],
  },
  {
    id: 'gluetun',
    name: 'Gluetun',
    subtitle: 'Tunnel Proton VPN',
    category: 'Téléchargements',
    url: '#',
    port: 'VPN',
    iconType: 'gluetun',
    accentBg: 'bg-emerald-500/15 border-emerald-400/25 text-emerald-300',
    accentGlow: 'rgba(16, 185, 129, 0.14)',
    stats: [],
  },
  {
    id: 'gdrive',
    name: 'Google Drive',
    subtitle: 'Rclone /mnt/media',
    category: 'Téléchargements',
    url: 'https://drive.google.com',
    port: 'FUSE',
    iconType: 'gdrive',
    accentBg: 'bg-cyan-500/15 border-cyan-400/25 text-cyan-300',
    accentGlow: 'rgba(6, 182, 212, 0.13)',
    stats: [
      { label: 'RESTANT', value: '—' },
      { label: 'UTILISÉ', value: '—' },
      { label: 'TOTAL', value: '—' },
    ],
  },
  {
    id: 'radarr',
    name: 'Radarr',
    subtitle: 'Gestion des Films',
    category: 'Automatisation',
    url: 'https://radarr.carretey-tristan.dev',
    port: '7878',
    iconType: 'radarr',
    accentBg: 'bg-amber-500/15 border-amber-400/25 text-amber-300',
    accentGlow: 'rgba(245, 158, 11, 0.14)',
    stats: [
      { label: 'WANTED', value: '—' },
      { label: 'MISSING', value: '—' },
      { label: 'QUEUED', value: '—' },
      { label: 'MOVIES', value: '—' },
    ],
  },
  {
    id: 'sonarr',
    name: 'Sonarr',
    subtitle: 'Gestion des Séries',
    category: 'Automatisation',
    url: 'https://sonarr.carretey-tristan.dev',
    port: '8989',
    iconType: 'sonarr',
    accentBg: 'bg-sky-500/15 border-sky-400/25 text-sky-300',
    accentGlow: 'rgba(14, 165, 233, 0.14)',
    stats: [
      { label: 'WANTED', value: '—' },
      { label: 'QUEUED', value: '—' },
      { label: 'SERIES', value: '—' },
    ],
  },
  {
    id: 'tdarr',
    adminOnly: true,
    name: 'Tdarr',
    subtitle: 'Optimisation & Transcodage',
    category: 'Automatisation',
    url: 'https://tdarr.carretey-tristan.dev',
    port: '8265',
    iconType: 'tdarr',
    accentBg: 'bg-orange-500/15 border-orange-400/25 text-orange-300',
    accentGlow: 'rgba(249, 115, 22, 0.14)',
    stats: [
      { label: 'QUEUE', value: '—' },
      { label: 'PROCESSED', value: '—' },
      { label: 'ERRORED', value: '—' },
      { label: 'SAVED', value: '—' },
    ],
  },
  {
    id: 'maintainerr',
    adminOnly: true,
    name: 'Maintainerr',
    subtitle: 'Nettoyage automatique',
    category: 'Automatisation',
    url: 'https://maintainerr.carretey-tristan.dev',
    port: '6246',
    iconType: 'maintainerr',
    accentBg: 'bg-teal-500/15 border-teal-400/25 text-teal-300',
    accentGlow: 'rgba(20, 184, 166, 0.14)',
    stats: [],
  },
  {
    id: 'prowlarr',
    name: 'Prowlarr',
    subtitle: 'Indexeurs & Trackers',
    category: 'Automatisation',
    url: 'https://prowlarr.carretey-tristan.dev',
    port: '9696',
    iconType: 'prowlarr',
    accentBg: 'bg-amber-500/15 border-amber-400/25 text-amber-300',
    accentGlow: 'rgba(251, 146, 60, 0.13)',
    stats: [],
  },
  {
    id: 'portainer',
    name: 'Portainer',
    subtitle: 'Gestion Docker',
    category: 'Tools',
    url: 'https://portainer.carretey-tristan.dev',
    port: '9443',
    iconType: 'portainer',
    accentBg: 'bg-cyan-500/15 border-cyan-400/25 text-cyan-300',
    accentGlow: 'rgba(34, 211, 238, 0.14)',
    stats: [],
  },
  {
    id: 'npm',
    name: 'NPM',
    subtitle: 'Reverse Proxy & SSL',
    category: 'Tools',
    url: 'https://npm.carretey-tristan.dev',
    port: '81',
    iconType: 'npm',
    accentBg: 'bg-rose-500/15 border-rose-400/25 text-rose-300',
    accentGlow: 'rgba(244, 63, 94, 0.14)',
    stats: [],
  },
  {
    id: 'ittools',
    name: 'IT-Tools',
    subtitle: 'Outils Dev & Réseau',
    category: 'Tools',
    url: 'https://it-tools.carretey-tristan.dev',
    port: '8686',
    iconType: 'ittools',
    accentBg: 'bg-emerald-500/15 border-emerald-400/25 text-emerald-300',
    accentGlow: 'rgba(16, 185, 129, 0.14)',
    stats: [],
  },
];

export const ServiceIcon = React.memo(function ServiceIcon({ type, iconImg, className = 'w-4 h-4' }) {
  if (iconImg) {
    return <img src={iconImg} alt={type} className={`${className} object-contain rounded opacity-85 group-hover:opacity-100 transition-opacity`} />;
  }
  switch (type) {
    case 'jellyfin':
      return <Play className={`${className} fill-current ml-0.5`} />;
    case 'jellyseerr':
      return <Eye className={className} />;
    case 'sabnzbd':
      return <HardDriveDownload className={className} />;
    case 'qbittorrent':
      return <Download className={className} />;
    case 'gluetun':
      return <ShieldCheck className={className} />;
    case 'gdrive':
      return <Cloud className={className} />;
    case 'bazarr':
      return <Subtitles className={className} />;
    case 'tdarr':
      return <Flame className={className} />;
    case 'radarr':
      return <Film className={className} />;
    case 'sonarr':
      return <Tv className={className} />;
    case 'maintainerr':
      return <Wrench className={className} />;
    case 'prowlarr':
      return <Radar className={className} />;
    case 'animesama':
      return <Sparkles className={className} />;
    case 'byparr':
      return <Globe className={className} />;
    case 'portainer':
      return <Container className={className} />;
    case 'npm':
      return <Lock className={className} />;
    case 'ittools':
      return <Wrench className={className} />;
    case 'portfolio':
      return <TrendingUp className={`${className} text-emerald-400`} />;
    default:
      return <Server className={className} />;
  }
});

export function isVerifiedOnline(service) {
  return Boolean(
    service.checkedAt
    && service.lastSuccess
    && !service.hasApiError
    && ['EN LIGNE', 'RUNNING', 'HEALTHY'].includes(service.status)
  );
}

export function serviceHref(service, isAdmin) {
  if (!service.url || service.url === '#') return undefined;
  return service.adminOnly && isAdmin ? `/admin/go/${service.id}` : service.url;
}

export const checkDate = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
export const ratioFormat = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function serviceStatus(service) {
  return isVerifiedOnline(service) ? 'En ligne' : service.status === 'INDISPONIBLE' ? 'Indisponible' : 'Non vérifié';
}

export function detailSections(service) {
  return (service.adminDetails ?? []).filter(section => section.items.length || section.empty);
}

export function detailDate(value) {
  return value && Number.isFinite(Date.parse(value)) ? checkDate.format(new Date(value)) : null;
}

export function formatEta(seconds) {
  if (seconds == null) return null;
  if (seconds < 60) return "Moins d'une minute restante";
  const minutes = Math.ceil(seconds / 60);
  return minutes < 60 ? `${minutes} min restantes` : `${Math.floor(minutes / 60)} h ${minutes % 60} min restantes`;
}

export function formatSeedEta(seconds) {
  if (seconds == null) return '-';
  if (seconds === 0) return '0 min';
  if (seconds < 60) return '< 1 min';
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days) return `${days} j ${hours % 24} h`;
  if (hours) return `${hours} h ${minutes % 60} min`;
  return `${minutes} min`;
}

export function incidentDuration(incident) {
  const minutes = Math.max(
    0,
    Math.floor(((incident.endedAt ? Date.parse(incident.endedAt) : Date.now()) - Date.parse(incident.startedAt)) / 60000),
  );
  if (minutes < 1) return "Moins d'une minute";
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

export function formatRelativeSeconds(timestamp, nowMs) {
  if (!timestamp) return 'En attente';
  const sec = Math.max(0, Math.floor((nowMs - timestamp) / 1000));
  if (sec < 5) return "A l'instant";
  if (sec < 60) return `il y a ${sec}s`;
  const min = Math.floor(sec / 60);
  return `il y a ${min} min`;
}
