/**
 * Menu Filter Section Component
 * Search, category filter and pills
 */

import { FilterBar, FilterSelect, FilterSearch } from '@/components/ui/FilterBar'

interface CategoryOption {
  value: string
  label: string
}

interface MenuFilterSectionProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  selectedCategory: string
  onCategoryChange: (category: string) => void
  categoryOptions: CategoryOption[]
}

export const MenuFilterSection = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categoryOptions,
}: MenuFilterSectionProps) => {
  return (
    <>
      {/* Filter Bar */}
      <FilterBar className="mb-6">
        <FilterSearch
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Search menu items..."
          className="md:max-w-xs"
        />
        <FilterSelect
          label="Category:"
          value={selectedCategory}
          onChange={onCategoryChange}
          options={categoryOptions}
        />
      </FilterBar>

      {/* Category Pills (Mobile friendly) */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categoryOptions.map((cat) => (
          <button
            key={cat.value}
            onClick={() => onCategoryChange(cat.value)}
            className={`px-3 py-1.5 rounded-full font-medium text-xs md:text-sm transition-all ${
              selectedCategory === cat.value
                ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-md'
                : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </>
  )
}

export default MenuFilterSection
