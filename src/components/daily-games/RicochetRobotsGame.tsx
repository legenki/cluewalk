import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw, Undo2 } from 'lucide-react';
import { GameShell, formatClock, type GameCompletion } from './GameShell';

type RobotColor = 'green' | 'red' | 'blue' | 'mustard';
type Dir = 'up' | 'down' | 'left' | 'right';

interface Pos {
  r: number;
  c: number;
}

type RobotMap = Record<RobotColor, Pos>;

const GRID_SIZE = 8;
const TARGET: Pos = { r: 5, c: 5 };
const PAR_MOVES = 5;

const INITIAL_ROBOTS: RobotMap = {
  green: { r: 6, c: 6 },
  red: { r: 1, c: 6 },
  blue: { r: 6, c: 0 },
  mustard: { r: 0, c: 5 },
};

const ROBOT_META: Record<RobotColor, { label: string; bg: string; sym: string }> = {
  green: { label: 'Green', bg: '#2F7D44', sym: '●' },
  red: { label: 'Red', bg: '#D96B43', sym: '▲' },
  blue: { label: 'Blue', bg: '#2E6F95', sym: '■' },
  mustard: { label: 'Mustard', bg: '#D9A426', sym: '◆' },
};

const BLOCKS = new Set(['3,3', '3,4', '4,3', '4,4']);

// Wall edges: "r,c,dir" means cell (r,c) has a wall on that side
const WALLS = new Set([
  '6,1,left',
  '2,1,top',
  '2,5,right',
  '5,5,bottom',
  '5,5,right',
  '0,2,right',
  '1,5,top',
]);

const OPP: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
const DELTA: Record<Dir, Pos> = {
  up: { r: -1, c: 0 },
  down: { r: 1, c: 0 },
  left: { r: 0, c: -1 },
  right: { r: 0, c: 1 },
};

function hasWall(r: number, c: number, dir: Dir): boolean {
  if (WALLS.has(`${r},${c},${dir}`)) return true;
  const d = DELTA[dir];
  const nr = r + d.r;
  const nc = c + d.c;
  if (nr < 0 || nr >= GRID_SIZE || nc < 0 || nc >= GRID_SIZE) return true;
  if (BLOCKS.has(`${nr},${nc}`)) return true;
  if (WALLS.has(`${nr},${nc},${OPP[dir]}`)) return true;
  return false;
}

function slideRobot(robots: RobotMap, who: RobotColor, dir: Dir): Pos {
  let { r, c } = robots[who];
  const d = DELTA[dir];
  const occupied = new Set(
    (Object.keys(robots) as RobotColor[])
      .filter((k) => k !== who)
      .map((k) => `${robots[k].r},${robots[k].c}`),
  );

  while (!hasWall(r, c, dir)) {
    const nr = r + d.r;
    const nc = c + d.c;
    if (occupied.has(`${nr},${nc}`)) break;
    r = nr;
    c = nc;
  }
  return { r, c };
}

interface Props {
  onBack: () => void;
  onComplete: (result: GameCompletion) => void;
}

export function RicochetRobotsGame({ onBack, onComplete }: Props) {
  const [robots, setRobots] = useState<RobotMap>(INITIAL_ROBOTS);
  const [history, setHistory] = useState<RobotMap[]>([]);
  const [selected, setSelected] = useState<RobotColor>('green');
  const [seconds, setSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintText, setHintText] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    if (solved) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [solved]);

  const move = useCallback(
    (dir: Dir) => {
      if (solved) return;
      const nextPos = slideRobot(robots, selected, dir);
      if (nextPos.r === robots[selected].r && nextPos.c === robots[selected].c) return;
      const nextRobots = { ...robots, [selected]: nextPos };
      const nextMoves = history.length + 1;
      setHistory((prev) => [...prev, robots]);
      setRobots(nextRobots);
      setHintText(null);

      if (selected === 'green' && nextPos.r === TARGET.r && nextPos.c === TARGET.c) {
        setSolved(true);
        const bonus = nextMoves <= PAR_MOVES ? 50 : 35;
        onComplete({
          timeSec: seconds,
          points: Math.max(20, bonus - hintsUsed * 5),
          hintsUsed,
          subtitle: `Reached target in ${nextMoves} moves (Par ${PAR_MOVES})`,
          shareGrid: ['GGGG', 'GGGG', 'GBBG', 'GGGG'],
        });
      }
    },
    [history.length, hintsUsed, onComplete, robots, seconds, selected, solved],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || solved) return;
      const map: Record<string, Dir> = {
        ArrowUp: 'up',
        w: 'up',
        W: 'up',
        ArrowDown: 'down',
        s: 'down',
        S: 'down',
        ArrowLeft: 'left',
        a: 'left',
        A: 'left',
        ArrowRight: 'right',
        d: 'right',
        D: 'right',
      };
      const dir = map[e.key];
      if (dir) {
        e.preventDefault();
        move(dir);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move, solved]);

  const destinations = useMemo(() => {
    const map = new Map<string, Dir>();
    (['up', 'down', 'left', 'right'] as Dir[]).forEach((dir) => {
      const dest = slideRobot(robots, selected, dir);
      if (dest.r !== robots[selected].r || dest.c !== robots[selected].c) {
        map.set(`${dest.r},${dest.c}`, dir);
      }
    });
    return map;
  }, [robots, selected]);

  const handleUndo = () => {
    if (history.length === 0 || solved) return;
    setRobots(history[history.length - 1]);
    setHistory((prev) => prev.slice(0, -1));
  };

  const handleReset = () => {
    if (solved) return;
    setRobots(INITIAL_ROBOTS);
    setHistory([]);
    setSelected('green');
    setHintText(null);
  };

  const handleHint = () => {
    setHintsUsed((h) => h + 1);
    setSelected('green');
    setHintText('Try sliding Green Left → Up → Right → Down along the walls.');
  };

  return (
    <GameShell
      title="Ricochet Robots"
      issue="#142"
      metaText={`${formatClock(seconds)} · Moves ${history.length} / ${PAR_MOVES}`}
      rules={[
        'Select any robot and slide it in 4 directions (click a dotted destination, use arrow keys, or tap the D-pad).',
        'Robots keep sliding until they hit a black wall, board edge, or another robot.',
        'Land the Green robot (●) on the ★ target in 5 moves or fewer.',
      ]}
      onBack={onBack}
      onHint={handleHint}
      dockLeft={
        <>
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="cp-press inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-ink transition hover:bg-line disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="cp-press inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-ink transition hover:bg-line"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </>
      }
      dockRight={
        <span className="rounded-full bg-brand-soft px-4 py-2 text-xs font-bold text-brand">
          Moves: {history.length} / {PAR_MOVES}
        </span>
      }
    >
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted sm:text-sm">
          Guide the green robot to the ★ target in the fewest slides
        </p>
        <span className="rounded-full bg-brand-soft px-3 py-1 text-[11px] font-bold text-brand">
          Par: {PAR_MOVES} moves
        </span>
      </div>

      {hintText && (
        <div className="mt-3 w-full rounded-xl border border-[#E8B931] bg-[#FEF7E6] px-3.5 py-2 text-xs font-medium text-[#8A6100]">
          {hintText}
        </div>
      )}

      {/* 8x8 Grid */}
      <div className="mt-5 grid grid-cols-8 overflow-hidden rounded-xl border-2 border-ink bg-surface-2 select-none">
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
          const r = Math.floor(idx / GRID_SIZE);
          const c = idx % GRID_SIZE;
          const key = `${r},${c}`;
          const isBlock = BLOCKS.has(key);
          const isTarget = r === TARGET.r && c === TARGET.c;
          const destDir = destinations.get(key);
          const robotEntry = (Object.keys(robots) as RobotColor[]).find(
            (k) => robots[k].r === r && robots[k].c === c,
          );

          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (robotEntry) {
                  setSelected(robotEntry);
                } else if (destDir) {
                  move(destDir);
                }
              }}
              style={{
                borderTopWidth: WALLS.has(`${r},${c},top`) ? 3 : 1,
                borderRightWidth: WALLS.has(`${r},${c},right`) ? 3 : 1,
                borderBottomWidth: WALLS.has(`${r},${c},bottom`) ? 3 : 1,
                borderLeftWidth: WALLS.has(`${r},${c},left`) ? 3 : 1,
                borderTopColor: WALLS.has(`${r},${c},top`) ? '#101413' : '#E8E8E4',
                borderRightColor: WALLS.has(`${r},${c},right`) ? '#101413' : '#E8E8E4',
                borderBottomColor: WALLS.has(`${r},${c},bottom`) ? '#101413' : '#E8E8E4',
                borderLeftColor: WALLS.has(`${r},${c},left`) ? '#101413' : '#E8E8E4',
              }}
              className={`relative grid h-10 w-10 place-items-center transition sm:h-12 sm:w-12 ${
                isBlock
                  ? 'cursor-default bg-ink'
                  : destDir
                    ? 'cursor-pointer bg-brand-soft/60 hover:bg-brand-soft'
                    : 'bg-surface-2'
              }`}
            >
              {isTarget && !robotEntry && (
                <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-brand bg-brand-soft text-xs font-bold text-brand">
                  ★
                </span>
              )}

              {destDir && !robotEntry && !isTarget && (
                <span className="h-2.5 w-2.5 rounded-full bg-brand/50" />
              )}

              {robotEntry && (
                <span
                  className={`grid h-7 w-7 place-items-center rounded-full border-[1.5px] border-ink text-[11px] font-bold text-white shadow-xs transition sm:h-8 sm:w-8 ${
                    selected === robotEntry ? 'ring-4 ring-brand/30 scale-105' : ''
                  }`}
                  style={{ backgroundColor: ROBOT_META[robotEntry].bg }}
                >
                  {ROBOT_META[robotEntry].sym}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Compact D-Pad for touch & quick clicks */}
      <div className="mt-4 flex items-center gap-2">
        {(
          [
            ['left', ArrowLeft, 'Left'],
            ['up', ArrowUp, 'Up'],
            ['down', ArrowDown, 'Down'],
            ['right', ArrowRight, 'Right'],
          ] as const
        ).map(([dir, Icon, label]) => (
          <button
            key={dir}
            type="button"
            onClick={() => move(dir)}
            aria-label={`Slide ${label}`}
            className="cp-press grid h-9 w-11 place-items-center rounded-lg border border-line bg-surface-2 text-ink transition hover:border-brand hover:bg-brand-soft hover:text-brand"
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
    </GameShell>
  );
}
