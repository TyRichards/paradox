// Build-time Font Awesome 6 Free lookup (Iconify JSON). Only the inline <svg> ships to the client.
import solid from '@iconify-json/fa6-solid/icons.json';
import regular from '@iconify-json/fa6-regular/icons.json';
import brands from '@iconify-json/fa6-brands/icons.json';

type IconSet = {
  prefix: string; width?: number; height?: number;
  icons: Record<string, { body: string; width?: number; height?: number }>;
  aliases?: Record<string, { parent: string }>;
};

const SETS: Record<string, { set: IconSet; prefix: string }> = {
  fas: { set: solid as IconSet, prefix: 'fas' },
  far: { set: regular as IconSet, prefix: 'far' },
  fab: { set: brands as IconSet, prefix: 'fab' },
};

export interface IconData { name: string; prefix: string; body: string; width: number; height: number; }

/** spec is "name" (solid) or "far:name" / "fab:name" / "fas:name". Unknown names FAIL THE BUILD (typos can't ship). */
export function getIcon(spec: string): IconData {
  const [p, n] = spec.includes(':') ? spec.split(':') : ['fas', spec];
  const entry = SETS[p];
  if (!entry) throw new Error(`Unknown icon prefix "${p}" in "${spec}"`);
  const { set } = entry;
  let name = n;
  let icon = set.icons[name];
  if (!icon && set.aliases?.[name]) { name = set.aliases[name].parent; icon = set.icons[name]; }
  if (!icon) throw new Error(`Font Awesome icon not found: ${spec}`);
  return {
    name: n, prefix: entry.prefix, body: icon.body,
    width: icon.width ?? set.width ?? 512,
    height: icon.height ?? set.height ?? 512,
  };
}
