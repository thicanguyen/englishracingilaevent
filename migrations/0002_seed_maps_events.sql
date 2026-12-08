-- ILA English Buzzer Racing — Seed Default Event & 6 Racing Maps
-- Run via: npx wrangler d1 execute ila-buzzer-racing-db --remote --file=./migrations/0002_seed_maps_events.sql

INSERT OR IGNORE INTO events (id, name, center_name, created_at)
VALUES (
  '00000000-0000-4000-8000-000000000001',
  'ILA English Festival 2026',
  'ILA English Buzzer Racing',
  '2026-01-01T00:00:00.000Z'
);

INSERT OR IGNORE INTO maps (id, name, description, preview_image, theme_config, is_active) VALUES
  (
    'classic',
    'Classic Racing',
    'Sunny Grand Prix circuit with red-white curbs and checkered banners.',
    '/src/assets/images/map_classic_racing_1796373809879.jpg',
    '{"accent":"#2563EB","trackBg":"#334155","trackBorder":"#0F172A","curbA":"#EF4444","curbB":"#FFFFFF","arenaBg":"from-sky-300 via-sky-100 to-emerald-100","laneBg":"rgba(51,65,85,0.92)","isDark":false,"decorType":"classic"}',
    1
  ),
  (
    'christmas',
    'Christmas Racing',
    'Snowy winter track with candy cane curbs and twinkling holiday trees.',
    '/src/assets/images/map_christmas_racing_1796373809381.jpg',
    '{"accent":"#DC2626","trackBg":"#1E293B","trackBorder":"#7F1D1D","curbA":"#DC2626","curbB":"#F8FAFC","arenaBg":"from-indigo-900 via-sky-800 to-slate-900","laneBg":"rgba(30,41,59,0.94)","isDark":true,"decorType":"christmas"}',
    1
  ),
  (
    'halloween',
    'Halloween Racing',
    'Moonlit pumpkin circuit with glowing lanterns and friendly bats.',
    '/src/assets/images/map_halloween_racing_1796373811609.jpg',
    '{"accent":"#F97316","trackBg":"#2E1065","trackBorder":"#581C87","curbA":"#F97316","curbB":"#1E1B4B","arenaBg":"from-purple-950 via-indigo-950 to-slate-950","laneBg":"rgba(46,16,101,0.94)","isDark":true,"decorType":"halloween"}',
    1
  ),
  (
    'jungle',
    'Jungle Adventure',
    'Wooden tropical bridge through lush palm trees and sunlit waterfalls.',
    '/src/assets/images/map_jungle_adventure_1796373811199.jpg',
    '{"accent":"#16A34A","trackBg":"#78350F","trackBorder":"#14532D","curbA":"#22C55E","curbB":"#FEF08A","arenaBg":"from-emerald-300 via-lime-100 to-teal-100","laneBg":"rgba(120,53,15,0.9)","isDark":false,"decorType":"jungle"}',
    1
  ),
  (
    'space',
    'Space Racing',
    'Rainbow starlight highway floating past glowing planets and nebulae.',
    '/src/assets/images/map_space_racing_1796373811805.jpg',
    '{"accent":"#8B5CF6","trackBg":"#0F172A","trackBorder":"#312E81","curbA":"#38BDF8","curbB":"#EC4899","arenaBg":"from-slate-950 via-violet-950 to-indigo-950","laneBg":"rgba(15,23,42,0.95)","isDark":true,"decorType":"space"}',
    1
  ),
  (
    'ocean',
    'Ocean Racing',
    'Sunlit coral reef seabed track surrounded by bubbles and seashells.',
    '/src/assets/images/map_ocean_racing_1796373814395.jpg',
    '{"accent":"#0891B2","trackBg":"#0C4A6E","trackBorder":"#164E63","curbA":"#22D3EE","curbB":"#FDE68A","arenaBg":"from-cyan-300 via-sky-200 to-teal-100","laneBg":"rgba(12,74,110,0.92)","isDark":false,"decorType":"ocean"}',
    1
  );
