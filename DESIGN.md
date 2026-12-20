# Yuko v1.0 — Design System (Monocromático Oslo)

Sistema visual e arquitetural do portal oficial da **Yuko v1.0** (comunidade brasileira, laboratório digital e hub de projetos associados).

## Identidade

- **Paleta padrão:** `oslo` (`light`: `#fafafa` / `#111315`, `dark`: `#0e1012` / `#f4f5f7`), com contraste `WCAG 2.2 AA` e 4 sementes opcionais no seletor `Aparência` (`terracota`, `botanico`, `oceanico`, `ameixa`).
- **Tipografia self-hosted:** `Fraunces Variable` (display/títulos), `DM Sans Variable` (corpo/UI) e `JetBrains Mono Variable` (metadados, tags e códigos).
- **Wordmark & Emblema:** palavra `"Yuko"` + `<YukoMark />` oficializado para favicon, avatar do Discord, selos compactos e Open Graph (`public/assets/og-yuko.png`).

## Rotas (`trailingSlash: 'always'`)

- **`/` (`index.astro`):** Hero (`SplitButton` para Discord + atalhos + `HeroSculpture`), comparação `Comunidade & Lab` × `Projeto Associado (DK Dimos)`, barra visual `70/30`, palco interativo de sprints (`YukoCycleStage`), escopos em foco, FAQ e atalhos finais.
- **`/projetos/` (`projetos.astro`):** `<ProjectHubGrid />` com filtros `Todos | Open Source | Sprints | Associados`, `<YukoCycleStage />` e critérios de associação (`DK Dimos` como referência ativa).
- **`/extensoes/` (`extensoes.astro`):** pilares **Yukon / Oslo / Verona**, as **6 extensões** (`Place`, `Dev`, `Inline`, `Make`, `Work`, `Field`), focos atuais e estratégia *Hub, não Ilha*, papéis e categorias do Discord.
- **`/manual/` (`manual.astro`):** quadro de controle (`<dl>`), premissa e limites, linhagem (`Guildas/E-Sports → NYX → Expliance → Yuko`), modelo de hub, licença **MIT**/segurança/LGPD e `<GlossaryExplorer />`.
- **`/404.html` (`404.astro`):** erro PT-BR com `noindex, nofollow`.

## Redirecionamentos (`vercel.json`)

- `/ciclo/` → `/projetos/` (`308`)
- `/governanca/` → `/manual/#regras` (`308`)
- Site 100% estático (sem endpoints serverless `/api/*`).
