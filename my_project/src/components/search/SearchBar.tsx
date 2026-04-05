import React, { useCallback, useEffect, useRef, useState } from 'react';

import { apiService } from '@/services/api';
import { debounce } from '@/utils/helpers';
import { sanitizeInput } from '@/utils/validators';

interface SearchResult {
  id: string;
  title: string;
  description: string;
  url: string;
}

interface SearchBarProps {
  placeholder?: string;
  minQueryLength?: number;
  debounceMs?: number;
  onSelect?: (result: SearchResult) => void;
}

export function SearchBar({
  placeholder = 'Search…',
  minQueryLength = 2,
  debounceMs = 300,
  onSelect,
}: SearchBarProps): React.ReactElement {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(
    debounce(async (q: string) => {
      if (q.length < minQueryLength) {
        setResults([]);
        setIsOpen(false);
        return;
      }
      setIsLoading(true);
      try {
        const safe = sanitizeInput(q);
        const response = await apiService.get<SearchResult[]>(
          `/api/search?q=${encodeURIComponent(safe)}`
        );
        setResults(response.data ?? []);
        setIsOpen(true);
      } catch {
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, debounceMs),
    [debounceMs, minQueryLength]
  );

  useEffect(() => {
    void debouncedSearch(query);
  }, [query, debouncedSearch]);

  function handleSelect(result: SearchResult): void {
    setQuery(result.title);
    setIsOpen(false);
    setActiveIndex(-1);
    onSelect?.(result);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>): void {
    if (!isOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(results[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  const listboxId = 'search-listbox';

  return (
    <div role="combobox" aria-expanded={isOpen} aria-haspopup="listbox" aria-owns={listboxId}>
      <input
        ref={inputRef}
        type="search"
        value={query}
        placeholder={placeholder}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => query.length >= minQueryLength && setIsOpen(true)}
        onBlur={() => setTimeout(() => setIsOpen(false), 150)}
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-activedescendant={activeIndex >= 0 ? `search-option-${activeIndex}` : undefined}
        aria-busy={isLoading}
      />

      {isOpen && results.length > 0 && (
        <ul ref={listRef} id={listboxId} role="listbox" aria-label="Search results">
          {results.map((result, index) => (
            <li
              key={result.id}
              id={`search-option-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={() => handleSelect(result)}
            >
              <span>{result.title}</span>
              <span>{result.description}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
