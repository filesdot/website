// src/lib/ecosystem.tsx
// Real project logos for the Linux ecosystem chips, using official
// simple-icons glyphs where available. Projects without a suitable official
// icon fall back to a clean text label (never an emoji).
//
// Icons are imported individually (tree-shaken) to avoid pulling the whole
// simple-icons pack into the production bundle.
import {
  siHyprland,
  siNiri,
  siSway,
  siNeovim,
  siAlacritty,
  siFishshell,
  siZsh,
  siTmux,
  siNixos,
  siArchlinux,
  siFedora,
  siDebian,
  siUbuntu,
  siVoidlinux,
  siOpensuse,
  siGentoo,
  siGnubash,
  siNushell,
  siHelix,
  siGnuemacs,
  siVim,
  siI3,
  siWayland,
  siLinux,
  siWezterm,
  siStarship,
  siAwesomewm,
  siBspwm,
  siDwm,
} from 'simple-icons';

interface SimpleIcon {
  title: string;
  path: string;
  hex: string;
}

const LOGOS: Record<string, SimpleIcon> = {
  hyprland: siHyprland,
  niri: siNiri,
  sway: siSway,
  neovim: siNeovim,
  alacritty: siAlacritty,
  fish: siFishshell,
  zsh: siZsh,
  tmux: siTmux,
  nixos: siNixos,
  arch: siArchlinux,
  fedora: siFedora,
  debian: siDebian,
  ubuntu: siUbuntu,
  void: siVoidlinux,
  opensuse: siOpensuse,
  gentoo: siGentoo,
  bash: siGnubash,
  nushell: siNushell,
  helix: siHelix,
  emacs: siGnuemacs,
  vim: siVim,
  i3: siI3,
  i3gaps: siI3,
  wayland: siWayland,
  linux: siLinux,
  wezterm: siWezterm,
  starship: siStarship,
  awesomewm: siAwesomewm,
  bspwm: siBspwm,
  dwm: siDwm,
};

function lookupIcon(name: string): SimpleIcon | null {
  const key = name.trim().toLowerCase();
  const icon = LOGOS[key];
  return icon && icon.path ? icon : null;
}

/** Renders the official logo for an ecosystem, or null when unavailable. */
export function EcosystemLogo({
  name,
  size = 14,
}: {
  name: string;
  size?: number;
}) {
  const icon = lookupIcon(name);
  if (!icon) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role="img"
      aria-label={icon.title}
      className="ecosystem-chip__icon"
    >
      <path fill="currentColor" d={icon.path} />
    </svg>
  );
}
