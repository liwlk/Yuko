import { useMemo, useRef, useState } from 'react';
import { GLOSSARY_CATEGORIES, type GlossaryCategory } from '../data/pages';

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export type GlossaryCategoryId = 'todos' | GlossaryCategory;

export type GlossaryCardTone =
  | 'default'
  | 'tonal-primary'
  | 'tonal-secondary'
  | 'tonal-tertiary'
  | 'primary'
  | 'secondary'
  | 'tertiary';

export interface GlossaryTerm {
  term: string;
  definition: string;
  category?: GlossaryCategory;
  tone?: GlossaryCardTone;
}

export interface GlossaryExplorerProps {
  terms: GlossaryTerm[];
}

export default function GlossaryExplorer({ terms }: GlossaryExplorerProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<GlossaryCategoryId>('todos');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const trimmed = query.trim();
  const normalizedQuery = normalizeSearchText(trimmed);

  const filteredTerms = useMemo(() => {
    return terms.filter((item) => {
      const matchesCategory = activeCategory === 'todos' || item.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        normalizeSearchText(item.term).includes(normalizedQuery) ||
        normalizeSearchText(item.definition).includes(normalizedQuery)
      );
    });
  }, [terms, activeCategory, normalizedQuery]);

  const count = filteredTerms.length;
  const empty = count === 0;
  const hasActiveFilter = query.length > 0 || activeCategory !== 'todos';

  const activeCategoryLabel =
    GLOSSARY_CATEGORIES.find((cat) => cat.id === activeCategory)?.label ?? 'Todos';

  const statusText = !trimmed
    ? activeCategory === 'todos'
      ? `${count} ${count === 1 ? 'termo exibido' : 'termos exibidos'} no glossário.`
      : `${count} de ${terms.length} termos na categoria "${activeCategoryLabel}".`
    : `${count} ${count === 1 ? 'termo encontrado' : 'termos encontrados'} para "${trimmed}"${
        activeCategory !== 'todos' ? ` em "${activeCategoryLabel}"` : ''
      }.`;

  return (
    <div className="glossary-explorer">
      <div className="glossary-controls">
        <div>
          <label htmlFor="glossarySearch" className="glossary-label">
            Filtrar termos do Manual v1.0
          </label>
          <div className="glossary-search-row">
            <input
              ref={searchInputRef}
              id="glossarySearch"
              className="search-pill"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex.: LGPD, DoD, chore, Issue, Termo v1.0..."
            />
            {hasActiveFilter && (
              <button
                type="button"
                className="glossary-clear-btn"
                aria-label="Limpar busca e filtros"
                onClick={() => {
                  setQuery('');
                  setActiveCategory('todos');
                  searchInputRef.current?.focus();
                }}
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div className="glossary-chips" role="group" aria-label="Filtrar por categoria">
          {GLOSSARY_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className="glossary-chip"
                aria-pressed={isSelected}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      <p id="glossaryStatus" className="glossary-status" aria-live="polite">
        {statusText}
      </p>

      <div className={count === 1 ? 'grid-2 glossary-grid-single' : 'grid-2'}>
        {filteredTerms.map((item) => {
          const toneClass =
            item.tone && item.tone !== 'default'
              ? item.tone.startsWith('tonal-')
                ? ` ${item.tone}`
                : ` tonal-${item.tone}`
              : '';

          return (
            <article
              key={item.term}
              className={`m3-card${toneClass}`}
              data-glossary-item="true"
            >
              <h3>{item.term}</h3>
              <p>{item.definition}</p>
            </article>
          );
        })}
      </div>

      <div id="glossaryEmpty" className="m3-card glossary-empty" hidden={!empty}>
        <h3>Nenhum termo encontrado</h3>
        <p>Tente buscar por outra palavra-chave ou limpe o filtro de categoria.</p>
      </div>
    </div>
  );
}
