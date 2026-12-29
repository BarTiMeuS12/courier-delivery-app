import { useEffect, useState } from 'react';
import { Alert, Box, Button, ButtonGroup, Paper, Stack, Typography } from '@mui/material';

const LEVELS = [
  [
    '###########',
    '#S..#.....#',
    '###.....#.#',
    '#...#.#.#.#',
    '#.#####.#.#',
    '#.#...#.#.#',
    '#.#.#.#.#.#',
    '#...#...#F#',
    '###########'
  ],
  [
    '#################',
    '#S......#...#...#',
    '####.##.###.#.#.#',
    '#.....#...#...#.#',
    '#.###.###.#####.#',
    '#.#.....#.....#.#',
    '#.#..########.#.#',
    '#.#...#.......#.#',
    '#.###.#...#####.#',
    '#...#..........F#',
    '#################'
  ],
  [
    '#######################',
    '#S#...........#.......#',
    '#.#.###.#####.#.#.###.#',
    '#.#.#.#.....#.#.#.....#',
    '#.#...#####.#.#.#####.#',
    '#.#.#...#...#.#.#.....#',
    '#...#.#.#.#.#.#.#####.#',
    '#.#...#.#.#...#.......#',
    '#.#.#####.#.#######.###',
    '#...#...#.#.......#...#',
    '#.###.#.#.#######.###.#',
    '#.....#...#..........F#',
    '#######################'
  ]
];

const MOVES = {
  ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
  KeyW: [-1, 0], KeyS: [1, 0], KeyA: [0, -1], KeyD: [0, 1]
};

const findStart = (map) => {
  const row = map.findIndex((line) => line.includes('S'));
  return { row, col: map[row].indexOf('S') };
};
const seconds = (ms) => `${(ms / 1000).toFixed(1)} с`;

export default function CourierGame() {
  const [level, setLevel] = useState(0);
  const [pos, setPos] = useState(findStart(LEVELS[0]));
  const [steps, setSteps] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [now, setNow] = useState(0);
  const [result, setResult] = useState(null);
  const [best, setBest] = useState({}); 

  const map = LEVELS[level];
  const elapsed = result ?? (startTime ? Math.max(0, now - startTime) : 0);

  function restart(index) {
    setLevel(index);
    setPos(findStart(LEVELS[index]));
    setSteps(0);
    setStartTime(null);
    setResult(null);
  }

  useEffect(() => {
    function onKeyDown(e) {
      const move = MOVES[e.code];
      if (!move || result !== null) return;
      e.preventDefault();

      const next = { row: pos.row + move[0], col: pos.col + move[1] };
      const cell = map[next.row]?.[next.col];
      if (!cell || cell === '#') return;

      const time = performance.now();
      const start = startTime ?? time;
      if (startTime === null) setStartTime(time);
      setPos(next);
      setSteps((s) => s + 1);

      if (cell === 'F') {
        const total = time - start;
        setResult(total);
        setBest((b) => ({ ...b, [level]: Math.min(b[level] ?? Infinity, total) }));
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pos, startTime, result, level, map]);

  useEffect(() => {
    if (startTime === null || result !== null) return undefined;
    const id = setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(id);
  }, [startTime, result]);

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>Мини-игра: доставка на скорость</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Довезите заказ от кафе 🏪 до клиента 🏠. Управление: стрелки или WASD.
      </Typography>

      <Stack direction="row" spacing={3} sx={{ mb: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <ButtonGroup size="small">
          {LEVELS.map((_, i) => (
            <Button key={i} variant={i === level ? 'contained' : 'outlined'} onClick={() => restart(i)}>
              Уровень {i + 1}
            </Button>
          ))}
        </ButtonGroup>
        <Typography>Время: {seconds(elapsed)}</Typography>
        <Typography>Шаги: {steps}</Typography>
        <Typography>Рекорд: {best[level] ? seconds(best[level]) : '—'}</Typography>
      </Stack>

      {result !== null && (
        <Alert severity="success" sx={{ mb: 2 }} action={
          level < LEVELS.length - 1
            ? <Button color="inherit" onClick={() => restart(level + 1)}>Следующий уровень</Button>
            : <Button color="inherit" onClick={() => restart(level)}>Ещё раз</Button>
        }>
          Доставлено за {seconds(result)}!
        </Alert>
      )}

      <Paper sx={{ p: 1, display: 'inline-block', maxWidth: '100%', overflowX: 'auto' }}>
        {map.map((line, row) => (
          <Box key={row} sx={{ display: 'flex' }}>
            {[...line].map((cell, col) => (
              <Box key={col} sx={{
                width: 30, height: 30, flexShrink: 0, fontSize: 20,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                bgcolor: cell === '#' ? '#455a64' : '#eceff1'
              }}>
                {pos.row === row && pos.col === col ? '🛵' : cell === 'S' ? '🏪' : cell === 'F' ? '🏠' : ''}
              </Box>
            ))}
          </Box>
        ))}
      </Paper>

      <Box sx={{ mt: 2 }}>
        <Button onClick={() => restart(level)}>Начать заново</Button>
      </Box>
    </Box>
  );
}
