/**
 * Standard Google Calendar Layout Algorithm
 * 
 * 1. Groups overlapping events.
 * 2. Assigns each event to the first available column.
 * 3. Events span from their assigned column to the far right.
 * 4. Overlapping events in higher columns visually cover the right portions of events in lower columns,
 *    creating the exact L-shape expansion behavior seen in Google Calendar without DOM segmentation.
 */

export interface LayoutEventInput {
  id: string;
  start: number; // minutes from midnight
  end: number; // minutes from midnight
}

export interface LayoutEventResult {
  id: string;
  top: number;
  height: number;
  left: number; // percentage
  width: number; // percentage
  zIndex: number;
}

export function computeCalendarLayout(events: LayoutEventInput[]): LayoutEventResult[] {
  if (events.length === 0) return [];

  // Sort by start time, then by longest duration
  const sorted = [...events].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    return b.end - a.end;
  });

  const results: LayoutEventResult[] = [];
  let currentGroup: LayoutEventInput[] = [];
  let groupEnd = 0;

  for (const event of sorted) {
    if (currentGroup.length === 0) {
      currentGroup.push(event);
      groupEnd = event.end;
    } else {
      if (event.start < groupEnd) {
        currentGroup.push(event);
        groupEnd = Math.max(groupEnd, event.end);
      } else {
        results.push(...layoutGroup(currentGroup));
        currentGroup = [event];
        groupEnd = event.end;
      }
    }
  }
  
  if (currentGroup.length > 0) {
    results.push(...layoutGroup(currentGroup));
  }

  return results;
}

function layoutGroup(events: LayoutEventInput[]): LayoutEventResult[] {
  const columns: number[] = []; 
  const eventCols = new Map<string, number>();

  for (const event of events) {
    let col = 0;
    while (col < columns.length && columns[col] > event.start) {
      col++;
    }
    columns[col] = event.end;
    eventCols.set(event.id, col);
  }

  const maxCols = columns.length;

  return events.map(event => {
    const col = eventCols.get(event.id)!;
    const left = (col / maxCols) * 100;
    // Event spans to the far right edge.
    // Higher z-index events will cleanly cover it.
    const width = 100 - left; 
    
    return {
      id: event.id,
      top: event.start,
      height: Math.max(event.end - event.start, 20), // min 20 min height for visibility
      left,
      width,
      zIndex: col + 10,
    };
  });
}

// ─── Time formatting helpers ──────────────────────────────────────────────────

function fmtTime(minutes: number, includePeriod = true): string {
  const totalMins = Math.floor(minutes % (24 * 60));
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  const mStr = m > 0 ? `:${m.toString().padStart(2, '0')}` : '';
  return includePeriod ? `${h12}${mStr} ${period}` : `${h12}${mStr}`;
}

export function formatTimeRange(startMin: number, endMin: number): string {
  const startH = Math.floor((startMin % (24 * 60)) / 60);
  const endH   = Math.floor((endMin   % (24 * 60)) / 60);
  const samePeriod = (startH < 12) === (endH < 12);
  if (samePeriod) {
    return `${fmtTime(startMin, false)} – ${fmtTime(endMin)}`;
  }
  return `${fmtTime(startMin)} – ${fmtTime(endMin)}`;
}

export function formatShortTime(startMin: number): string {
  return fmtTime(startMin);
}
