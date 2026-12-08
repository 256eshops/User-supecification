'use client';

import type { WorkspaceSection } from '@/lib/types';

interface TopNavBarProps {
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  onExportSpec: () => void;
}

const TOP_LINKS: { id: WorkspaceSection; label: string }[] = [
  { id: 'intake', label: 'Intake' },
  { id: 'interview', label: 'Interview' },
  { id: 'workflows', label: 'Workflows' },
  { id: 'requirements', label: 'Requirements' },
  { id: 'specification', label: 'Specification' },
];

export function TopNavBar({
  activeSection,
  onSelectSection,
  onExportSpec,
}: TopNavBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 h-14 flex items-center justify-between gap-8">
      <a
        href="#workspace"
        onClick={(e) => {
          e.preventDefault();
          onSelectSection('intake');
        }}
        className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
      >
        Specwright
      </a>

      <nav
        aria-label="Primary workspace navigation"
        className="hidden md:flex items-center gap-6"
      >
        {TOP_LINKS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isActive
                  ? 'text-blue-700 border-blue-600'
                  : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="shrink-0">
        <button
          type="button"
          onClick={onExportSpec}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Export Spec
        </button>
      </div>
    </header>
  );
}
