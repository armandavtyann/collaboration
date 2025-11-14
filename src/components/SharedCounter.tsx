'use client';

import { useCurrentTime, formatTimestamp } from '@/hooks/useCurrentTime';
import type { CounterState } from '@/types/collaboration';

interface SharedCounterProps {
  counter: CounterState;
  onIncrement: () => void;
  onDecrement: () => void;
}

export default function SharedCounter({
  counter,
  onIncrement,
  onDecrement,
}: SharedCounterProps) {
  const currentTime = useCurrentTime();

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-md p-6 border border-zinc-200 dark:border-zinc-800">
      <h2 className="text-xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">
        Shared Counter
      </h2>
      <div className="flex flex-col items-center gap-4">
        <div className="text-6xl font-bold text-zinc-900 dark:text-zinc-50">
          {counter.value}
        </div>
        <div className="flex gap-3">
          <button
            onClick={onDecrement}
            className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors shadow-md hover:shadow-lg active:scale-95"
          >
            −
          </button>
          <button
            onClick={onIncrement}
            className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition-colors shadow-md hover:shadow-lg active:scale-95"
          >
            +
          </button>
        </div>
        {counter.lastUpdatedBy && (
          <div className="mt-4 p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg w-full text-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Last updated by <span className="font-semibold text-zinc-900 dark:text-zinc-50">{counter.lastUpdatedBy}</span>
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-1">
              {formatTimestamp(counter.lastUpdatedAt, currentTime)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
