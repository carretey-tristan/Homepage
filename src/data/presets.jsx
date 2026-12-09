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
  youtube: {
    bg: 'bg-red-500/15 border-red-500/25 text-red-400',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  netflix: {
    bg: 'bg-red-600/15 border-red-600/25 text-red-500',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M5.398 0v24c1.173-.424 2.378-.814 3.602-1.168V0H5.398zm9.6 0v17.472l3.602 1.047V0H15zm-4.8 0l4.8 17.84V6.16L10.2 0z" />
      </svg>
    ),
  },
  crunchyroll: {
    bg: 'bg-orange-500/15 border-orange-500/25 text-orange-400',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z" />
        <circle cx="14" cy="9" r="1.5" />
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
    bg: 'bg-rose-500/15 border-rose-500/25 text-rose-400',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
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
    bg: 'bg-indigo-500/15 border-indigo-500/25 text-indigo-400',
    svg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
        <path d="M20.25 4.5H3.75C2.508 4.5 1.5 5.508 1.5 6.75v10.5c0 1.242 1.008 2.25 2.25 2.25h16.5c1.242 0 2.25-1.008 2.25-2.25V6.75c0-1.242-1.008-2.25-2.25-2.25zm-.6 2.25L12 12.375 4.35 6.75h15.3zM3.75 17.25V8.13l7.74 5.798c.308.232.712.232 1.02 0l7.74-5.798v9.12H3.75z" />
      </svg>
    ),
  },
};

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
