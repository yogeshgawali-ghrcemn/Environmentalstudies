import { useMemo, useState } from 'react';
import { INDIAN_BIODIVERSITY_HIGHLIGHTS, INDIAN_ENVIRONMENTAL_LAWS, INDIAN_RIVER_EXAMPLES } from '../../datasets/environmentalData';
import { UN_SDGS } from '../../datasets/sdgData';

export function SdgExplorerLab() {
  const [selectedGoalNumber, setSelectedGoalNumber] = useState(13);
  const [filterMode, setFilterMode] = useState<'all' | 'eco-core'>('all');
  const [completedChallenges, setCompletedChallenges] = useState<number[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'sdgs' | 'indian-laws' | 'india-case-studies'>('sdgs');

  const ecoCoreNumbers = [6, 7, 11, 12, 13, 14, 15];
  const visibleGoals = useMemo(
    () =>
      filterMode === 'all'
        ? UN_SDGS
        : UN_SDGS.filter((g) => ecoCoreNumbers.includes(g.number)),
    [filterMode],
  );

  const selectedGoal = UN_SDGS.find((g) => g.number === selectedGoalNumber) ?? UN_SDGS[0];

  const toggleChallenge = (goalNum: number) => {
    setCompletedChallenges((prev) =>
      prev.includes(goalNum) ? prev.filter((n) => n !== goalNum) : [...prev, goalNum],
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'sdgs', label: '1. Interactive 17 UN SDGs Explorer' },
          { id: 'indian-laws', label: '2. Indian Environmental Legislation' },
          { id: 'india-case-studies', label: '3. Indian Rivers & Biodiversity Reserves' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveSubTab(t.id as typeof activeSubTab)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeSubTab === t.id
                ? 'bg-forest-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeSubTab === 'sdgs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                  filterMode === 'all' ? 'bg-forest-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                All 17 Goals
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('eco-core')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                  filterMode === 'eco-core' ? 'bg-forest-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                Core Environmental SDGs (6, 7, 11–15)
              </button>
            </div>
            <div className="text-xs font-medium text-forest-700 dark:text-forest-300">
              Action Pledges Accepted: {completedChallenges.length} / 17
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
            {visibleGoals.map((goal) => {
              const isSelected = goal.number === selectedGoal.number;
              const isDone = completedChallenges.includes(goal.number);
              return (
                <button
                  key={goal.number}
                  type="button"
                  onClick={() => setSelectedGoalNumber(goal.number)}
                  style={{ backgroundColor: goal.color }}
                  className={`relative flex flex-col justify-between rounded-xl p-2.5 text-left text-white shadow-sm transition hover:scale-[1.03] ${
                    isSelected ? 'ring-4 ring-slate-900 dark:ring-white' : 'opacity-90'
                  }`}
                >
                  <span className="text-lg font-extrabold leading-none">{goal.number}</span>
                  <span className="mt-2 text-[11px] font-semibold leading-tight">
                    {goal.shortTitle}
                  </span>
                  {isDone && (
                    <span className="absolute right-1.5 top-1.5 rounded-full bg-white px-1 text-[10px] font-bold text-slate-900">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  style={{ backgroundColor: selectedGoal.color }}
                  className="flex h-12 w-12 items-center justify-center rounded-xl text-xl font-black text-white"
                >
                  {selectedGoal.number}
                </span>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                    SDG {selectedGoal.number}: {selectedGoal.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {selectedGoal.description}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleChallenge(selectedGoal.number)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  completedChallenges.includes(selectedGoal.number)
                    ? 'bg-emerald-600 text-white'
                    : 'border border-emerald-600 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40'
                }`}
              >
                {completedChallenges.includes(selectedGoal.number)
                  ? 'Challenge Pledged ✓'
                  : 'Accept Student Challenge'}
              </button>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <div className="rounded-lg bg-emerald-50 p-3 text-xs dark:bg-emerald-950/40">
                <div className="font-bold text-forest-800 dark:text-forest-300">Environmental Link</div>
                <p className="mt-1 leading-relaxed">{selectedGoal.environmentalLink}</p>
              </div>
              <div className="rounded-lg bg-skywater-50 p-3 text-xs dark:bg-skywater-950/40">
                <div className="font-bold text-skywater-800 dark:text-skywater-300">Indian Practical Example</div>
                <p className="mt-1 leading-relaxed">{selectedGoal.indiaExample}</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-3 text-xs dark:bg-amber-950/40">
                <div className="font-bold text-amber-900 dark:text-amber-300">Student Action Challenge</div>
                <p className="mt-1 leading-relaxed">{selectedGoal.studentActionChallenge}</p>
              </div>
            </div>

            <div className="mt-3 text-xs text-slate-600 dark:text-slate-300">
              <strong>Key Targets:</strong> {selectedGoal.targets.join(' • ')}
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'indian-laws' && (
        <div className="grid gap-3 md:grid-cols-2">
          {INDIAN_ENVIRONMENTAL_LAWS.map((law) => (
            <div
              key={law.name}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-forest-800 dark:text-forest-300">{law.name}</h4>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-900">
                  {law.year}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-300">{law.purpose}</p>
              <p className="mt-1.5 rounded bg-stone-50 p-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <strong>Key Provision:</strong> {law.keyProvision}
              </p>
            </div>
          ))}
        </div>
      )}

      {activeSubTab === 'india-case-studies' && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h4 className="text-sm font-bold">Indian Biodiversity Hotspots &amp; Reserves</h4>
            {INDIAN_BIODIVERSITY_HIGHLIGHTS.map((b) => (
              <div key={b.name} className="rounded-lg border border-slate-100 p-2.5 text-xs dark:border-slate-800">
                <div className="font-bold text-forest-700 dark:text-forest-400">
                  {b.name} <span className="font-normal text-slate-500">({b.state})</span>
                </div>
                <div>{b.type} — {b.notableSpecies}</div>
              </div>
            ))}
          </div>
          <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h4 className="text-sm font-bold">Indian River Conservation Initiatives</h4>
            {INDIAN_RIVER_EXAMPLES.map((r) => (
              <div key={r.river} className="rounded-lg border border-slate-100 p-2.5 text-xs dark:border-slate-800">
                <div className="font-bold text-skywater-700 dark:text-skywater-300">
                  {r.river} Basin ({r.basin})
                </div>
                <div className="mt-0.5"><strong>Pressures:</strong> {r.issues}</div>
                <div className="mt-0.5 text-emerald-700 dark:text-emerald-300">
                  <strong>Action:</strong> {r.initiative}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
