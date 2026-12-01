import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';

export interface Column<T> {
  header: string;
  accessor?: keyof T;
  render?: (item: T) => React.ReactNode;
  className?: string;
}

export interface AdminTableProps<T> {
  title: string;
  subtitle?: string;
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  searchPlaceholder?: string;
  searchFilter?: (item: T, query: string) => boolean;
  onAdd?: () => void;
  addLabel?: string;
  filterOptions?: { label: string; value: string }[];
  onFilterChange?: (value: string) => void;
  activeFilter?: string;
  actionsRender?: (item: T) => React.ReactNode;
}

export function AdminTable<T>({
  title,
  subtitle,
  data,
  columns,
  keyExtractor,
  searchPlaceholder = 'بحث...',
  searchFilter,
  onAdd,
  addLabel = 'إضافة جديد',
  filterOptions,
  onFilterChange,
  activeFilter,
  actionsRender,
}: AdminTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = data.filter((item) => {
    if (!searchQuery.trim() || !searchFilter) return true;
    return searchFilter(item, searchQuery.trim());
  });

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-brand-border dark:border-slate-800 shadow-soft overflow-hidden">
      {/* Table Header Bar */}
      <div className="p-5 sm:p-6 border-b border-brand-border dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-brand-navy dark:text-white">{title}</h3>
          {subtitle && (
            <p className="text-xs text-textMuted dark:text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          {searchFilter && (
            <div className="relative min-w-[220px]">
              <Search
                className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full ps-10 pe-4 py-2 rounded-xl border border-brand-border dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 text-brand-navy dark:text-white"
              />
            </div>
          )}

          {/* Filters */}
          {filterOptions && onFilterChange && (
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
              {filterOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => onFilterChange(opt.value)}
                  className={`px-3 py-1 rounded-lg transition-colors ${
                    activeFilter === opt.value
                      ? 'bg-white dark:bg-slate-700 text-brand-primary dark:text-sky-400 shadow-sm'
                      : 'text-textMuted dark:text-slate-400 hover:text-textPrimary dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {/* Add Button */}
          {onAdd && (
            <Button variant="primary" size="sm" icon={<Plus className="w-4 h-4" />} onClick={onAdd}>
              {addLabel}
            </Button>
          )}
        </div>
      </div>

      {/* Table Content */}
      {filteredData.length === 0 ? (
        <EmptyState
          title="لا توجد بيانات مطابقة"
          description={
            searchQuery
              ? 'لم يتم العثور على نتائج تطابق معايير البحث الحالية.'
              : 'لا توجد سجلات مضافة حتى الآن.'
          }
          actionLabel={onAdd ? addLabel : undefined}
          onAction={onAdd}
          className="border-none m-6"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-brand-secondaryBg/50 dark:bg-slate-800/80 text-textMuted dark:text-slate-400 font-bold border-b border-brand-border dark:border-slate-800">
                {columns.map((col, idx) => (
                  <th key={idx} className={`p-4 ${col.className || ''}`}>
                    {col.header}
                  </th>
                ))}
                {actionsRender && <th className="p-4 text-end">إجراءات</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/60 dark:divide-slate-800">
              {filteredData.map((item) => (
                <tr
                  key={keyExtractor(item)}
                  className="hover:bg-brand-secondaryBg/30 dark:hover:bg-slate-800/50 transition-colors"
                >
                  {columns.map((col, idx) => (
                    <td key={idx} className={`p-4 ${col.className || ''}`}>
                      {col.render
                        ? col.render(item)
                        : col.accessor
                          ? String(item[col.accessor] ?? '')
                          : null}
                    </td>
                  ))}
                  {actionsRender && (
                    <td className="p-4 text-end">
                      <div className="flex items-center justify-end gap-1.5">
                        {actionsRender(item)}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Table Footer Count */}
      <div className="p-4 bg-brand-mainBg/60 dark:bg-slate-950/60 border-t border-brand-border dark:border-slate-800 flex items-center justify-between text-xs text-textMuted dark:text-slate-400">
        <span>إجمالي السجلات: {filteredData.length}</span>
        <span>مزامنة فورية مع الذاكرة المحلية (localStorage)</span>
      </div>
    </div>
  );
}
