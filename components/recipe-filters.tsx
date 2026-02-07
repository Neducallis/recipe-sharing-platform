'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { RECIPE_CATEGORIES, SORT_OPTIONS } from '@/lib/constants';

interface RecipeFiltersProps {
  query: string;
  category: string;
  difficulty: string;
  maxTime: string;
  sort: string;
  basePath: string;
}

export function RecipeFilters({ query, category, difficulty, maxTime, sort, basePath }: RecipeFiltersProps) {
  const router = useRouter();
  const [localQuery, setLocalQuery] = useState(query);
  const [localCategory, setLocalCategory] = useState(category);
  const [localDifficulty, setLocalDifficulty] = useState(difficulty);
  const [localMaxTime, setLocalMaxTime] = useState(maxTime);
  const [localSort, setLocalSort] = useState(sort);

  const applyFilters = useCallback(() => {
    const params = new URLSearchParams();
    if (localQuery) params.set('q', localQuery);
    if (localCategory) params.set('category', localCategory);
    if (localDifficulty) params.set('difficulty', localDifficulty);
    if (localMaxTime) params.set('max_time', localMaxTime);
    if (localSort && localSort !== 'newest') params.set('sort', localSort);
    params.set('page', '1');
    router.push(`${basePath}?${params.toString()}`);
  }, [localQuery, localCategory, localDifficulty, localMaxTime, localSort, basePath, router]);

  const clearFilters = useCallback(() => {
    setLocalQuery('');
    setLocalCategory('');
    setLocalDifficulty('');
    setLocalMaxTime('');
    setLocalSort('newest');
    router.push(basePath);
  }, [basePath, router]);

  const hasFilters = query || category || difficulty || maxTime || (sort && sort !== 'newest');

  return (
    <div className="mb-8 p-4 bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <label htmlFor="search-recipes" className="block text-sm font-medium text-gray-700 mb-1">
            Search
          </label>
          <input
            id="search-recipes"
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
            placeholder="Title, ingredients, category..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
          />
        </div>
        <div>
          <label htmlFor="category-recipes" className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            id="category-recipes"
            value={localCategory}
            onChange={(e) => setLocalCategory(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900 min-w-[120px]"
          >
            <option value="">Any</option>
            {RECIPE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="difficulty-recipes" className="block text-sm font-medium text-gray-700 mb-1">
            Difficulty
          </label>
          <select
            id="difficulty-recipes"
            value={localDifficulty}
            onChange={(e) => setLocalDifficulty(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
          >
            <option value="">Any</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
        <div>
          <label htmlFor="max_time-recipes" className="block text-sm font-medium text-gray-700 mb-1">
            Max time (min)
          </label>
          <select
            id="max_time-recipes"
            value={localMaxTime}
            onChange={(e) => setLocalMaxTime(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
          >
            <option value="">Any</option>
            <option value="15">15 min</option>
            <option value="30">30 min</option>
            <option value="45">45 min</option>
            <option value="60">1 hr</option>
            <option value="90">1.5 hrs</option>
            <option value="120">2 hrs</option>
          </select>
        </div>
        <div>
          <label htmlFor="sort-recipes" className="block text-sm font-medium text-gray-700 mb-1">
            Sort
          </label>
          <select
            id="sort-recipes"
            value={localSort}
            onChange={(e) => setLocalSort(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={applyFilters}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
          >
            Apply
          </button>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
