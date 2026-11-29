-- 0014 — Radar: PCI Concursos como 2ª fonte (agregador de todas as bancas). Só a lista; sem PDFs (robots.txt do PCI).
insert into public.radar_sources (slug, name, kind, config) values
  ('pci', 'PCI Concursos (todas as bancas, SP)', 'pci', '{"base":"https://www.pciconcursos.com.br","lists":["/concursos/sudeste/"]}'::jsonb)
on conflict (slug) do nothing;
