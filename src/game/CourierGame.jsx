import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert, Box, Button, Chip, Paper, Stack, ToggleButton, ToggleButtonGroup, Typography
} from '@mui/material';

import { LEVELS, findCell, formatTime, isWall, stepsWord } from './levels.js';

const KEY_TO_DIRECTION = {
  ArrowUp: [-1, 0], KeyW: [-1, 0],
  ArrowDown: [1, 0], KeyS: [1, 0],
  ArrowLeft: [0, -1], KeyA: [0, -1],
  ArrowRight: [0, 1], KeyD: [0, 1]
};

const cellKey = ({ row, col }) => `${row}:${col}`;

// Мини-игра: курьер (🛵) должен как можно быстрее доехать от кафе (🏪) до клиента (🏠).
// Рекорды и открытые уровни хранятся в Redux (слайс game) и приходят через props.
export default function CourierGame({ bestTimes, unlockedLevel, onFinish, onResetRecords }) {
  const [levelIndex, setLevelIndex] = useState(0);
  const [pos, setPos] = useState(() => findCell(LEVELS[0].map, 'S'));
  const [trail, setTrail] = useState(() => [cellKey(findCell(LEVELS[0].map, 'S'))]);
  const [steps, setSteps] = useState(0);
  const [status, setStatus] = useState('ready');
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState(null);
  const startRef = useRef(0);

  const map = LEVELS[levelIndex].map;
  const rows = map.length;
  const cols = map[0].length;
  const level = levelIndex + 1;
  const best = bestTimes[level];

  const startLevel = useCallback((index) => {
    const start = findCell(LEVELS[index].map, 'S');
    setLevelIndex(index);
    setPos(start);
    setTrail([cellKey(start)]);
    setSteps(0);
    setStatus('ready');
    setElapsed(0);
    setResult(null);
  }, []);

  const move = useCallback(([dRow, dCol]) => {
    if (status === 'finished') return;

    const next = { row: pos.row + dRow, col: pos.col + dCol };
    if (isWall(map, next)) return;

    const now = performance.now();
    if (status === 'ready') {
      startRef.current = now;
      setStatus('playing');
    }

    setPos(next);
    setSteps((s) => s + 1);
    setTrail((t) => (t.includes(cellKey(next)) ? t : [...t, cellKey(next)]));

    if (map[next.row][next.col] === 'F') {
      const time = status === 'ready' ? 0 : Math.round(now - startRef.current);
      setElapsed(time);
      setStatus('finished');
      setResult({ time, isRecord: best === undefined || time < best });
      onFinish(level, time);
    }
  }, [status, pos, map, best, level, onFinish]);

  useEffect(() => {
    function handleKeyDown(e) {
      const direction = KEY_TO_DIRECTION[e.code];
      if (!direction) return;
      e.preventDefault();
      move(direction);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [move]);

  useEffect(() => {
    if (status !== 'playing') return undefined;

    const id = setInterval(() => setElapsed(performance.now() - startRef.current), 100);
    return () => clearInterval(id);
  }, [status]);

  const cellSize = `min(36px, calc((100vw - 64px - ${(cols - 1) * 2}px) / ${cols}))`;

  function renderCell(symbol, row, col) {
    const isCourier = pos.row === row && pos.col === col;
    const onTrail = trail.includes(`${row}:${col}`);

    let background = '#eceff1';
    if (symbol === '#') background = '#455a64';
    else if (onTrail) background = 'rgba(216, 27, 96, 0.18)';

    let content = '';
    if (isCourier) content = '🛵';
    else if (symbol === 'S') content = '🏪';
    else if (symbol === 'F') content = '🏠';

    return (
      <Box
        key={`${row}:${col}`}
        data-cell={symbol === '#' ? 'wall' : 'road'}
        sx={{
          width: cellSize,
          height: cellSize,
          bgcolor: background,
          borderRadius: symbol === '#' ? 0.5 : 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: `calc(${cellSize} * 0.7)`,
          lineHeight: 1,
          userSelect: 'none'
        }}
      >
        {content}
      </Box>
    );
  }

  const arrowButton = (label, direction, ariaLabel) => (
    <Button
      variant="outlined"
      aria-label={ariaLabel}
      onClick={() => move(direction)}
      sx={{ minWidth: 48, height: 48, fontSize: 18 }}
    >
      {label}
    </Button>
  );

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Мини-игра: доставка на скорость
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Довезите заказ от кафе 🏪 до клиента 🏠 как можно быстрее.
        Управление: стрелки или WASD. Таймер запускается с первого шага.
      </Typography>

      <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={levelIndex}
          onChange={(e, value) => value !== null && startLevel(value)}
        >
          {LEVELS.map((lvl, index) => (
            <ToggleButton key={lvl.name} value={index} disabled={index + 1 > unlockedLevel}>
              {index + 1 > unlockedLevel ? `🔒 ${lvl.name}` : lvl.name}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <Chip label={`Время: ${formatTime(elapsed)}`} color={status === 'playing' ? 'primary' : 'default'} />
        <Chip label={`Шаги: ${steps}`} />
        <Chip label={`Рекорд: ${best === undefined ? '—' : formatTime(best)}`} variant="outlined" />
      </Stack>

      {result && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          action={
            <Stack direction="row" spacing={1}>
              <Button color="inherit" size="small" onClick={() => startLevel(levelIndex)}>
                Ещё раз
              </Button>
              {levelIndex < LEVELS.length - 1 && (
                <Button color="inherit" size="small" variant="outlined" onClick={() => startLevel(levelIndex + 1)}>
                  Следующий уровень
                </Button>
              )}
            </Stack>
          }
        >
          Заказ доставлен за {formatTime(result.time)}, {steps} {stepsWord(steps)}!
          {result.isRecord && ' Новый рекорд!'}
          {levelIndex === LEVELS.length - 1 && ' Все уровни пройдены 🎉'}
        </Alert>
      )}

      <Paper sx={{ p: 2, display: 'inline-block', maxWidth: '100%' }}>
        <Box
          role="grid"
          aria-label="Игровое поле"
          sx={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, auto)`, gap: '2px' }}
        >
          {map.map((line, row) => line.split('').map((symbol, col) => renderCell(symbol, row, col)))}
        </Box>
      </Paper>

      {}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 48px)', gap: 1, mt: 2 }}>
        <span />
        {arrowButton('▲', [-1, 0], 'Вверх')}
        <span />
        {arrowButton('◀', [0, -1], 'Влево')}
        {arrowButton('▼', [1, 0], 'Вниз')}
        {arrowButton('▶', [0, 1], 'Вправо')}
      </Box>

      <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
        <Button onClick={() => startLevel(levelIndex)}>Начать уровень заново</Button>
        <Button color="error" onClick={() => { onResetRecords(); startLevel(0); }}>
          Сбросить рекорды
        </Button>
      </Stack>

      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1 }}>
        Поле: {cols}×{rows}. Каждый пройденный уровень открывает следующий.
      </Typography>
    </Box>
  );
}