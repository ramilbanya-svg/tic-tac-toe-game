import React, { useState } from 'react';
import { Heart, Sparkles, Trophy, RotateCcw, Gift } from 'lucide-react';

const App = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [gameStatus, setGameStatus] = useState('playing');
  const [promoCode, setPromoCode] = useState('');
  const [showPromo, setShowPromo] = useState(false);
  const [score, setScore] = useState({ wins: 0, losses: 0 });
  const [animatingSquares, setAnimatingSquares] = useState([]);

  // ВСТАВЬ СЮДА СВОИ ТОКЕНЫ (или оставь так для теста)
  const TELEGRAM_BOT_TOKEN = '8444921944:AAHb3CtsiYLAGWW9yJ3P0YsYrY4bH226MQc';
  const TELEGRAM_CHAT_ID = '950623099';

  const sendTelegramMessage = async (text) => {
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: text,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });

    if (!response.ok) {
      console.error('Telegram ошибка:', await response.text());
    }
  } catch (err) {
    console.error('Не удалось отправить в Telegram:', err);
  }
};

  const generatePromoCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i = 5; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    return code;
  };

  const checkWinner = (squares) => {
    const lines = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    for (let line of lines) {
      const [a,b,c] = line;
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line };
      }
    }
    if (squares.every(s => s !== null)) return { winner: 'draw', line: [] };
    return null;
  };

  const minimax = (squares, depth, isMaximizing, alpha, beta) => {
    const result = checkWinner(squares);
    if (result) {
      if (result.winner === 'O') return 10 - depth;
      if (result.winner === 'X') return depth - 10;
      return 0;
    }
    if (isMaximizing) {
      let maxScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (!squares[i]) {
          squares[i] = 'O';
          const score = minimax(squares, depth + 1, false, alpha, beta);
          squares[i] = null;
          maxScore = Math.max(score, maxScore);
          alpha = Math.max(alpha, score);
          if (beta <= alpha) break;
        }
      }
      return maxScore;
    } else {
      let minScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (!squares[i]) {
          squares[i] = 'X';
          const score = minimax(squares, depth + 1, true, alpha, beta);
          squares[i] = null;
          minScore = Math.min(score, minScore);
          beta = Math.min(beta, score);
          if (beta <= alpha) break;
        }
      }
      return minScore;
    }
  };

  const getBestMove = (squares) => {
    let bestScore = -Infinity;
    let bestMove = -1;
    for (let i = 0; i < 9; i++) {
      if (!squares[i]) {
        squares[i] = 'O';
        const score = minimax(squares, 0, false, -Infinity, Infinity);
        squares[i] = null;
        if (score > bestScore) {
          bestScore = score;
          bestMove = i;
        }
      }
    }
    return bestMove;
  };

  const handleClick = (index) => {
    if (board[index] || gameStatus !== 'playing' || !isPlayerTurn) return;

    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);
    setAnimatingSquares([index]);
    setIsPlayerTurn(false);

    const result = checkWinner(newBoard);
    if (result) {
      handleGameEnd(result, newBoard);
      return;
    }

    setTimeout(() => {
      const aiMove = getBestMove(newBoard);
      if (aiMove !== -1) {
        newBoard[aiMove] = 'O';
        setBoard(newBoard);
        setAnimatingSquares([aiMove]);
        const aiResult = checkWinner(newBoard);
        if (aiResult) handleGameEnd(aiResult, newBoard);
        else setIsPlayerTurn(true);
      }
    }, 600);
  };

  const handleGameEnd = (result, finalBoard) => {
    if (result.line.length > 0) setAnimatingSquares(result.line);

    if (result.winner === 'X') {
      const code = generatePromoCode();
      setPromoCode(code);
      setShowPromo(true);
      setGameStatus('won');
      setScore(prev => ({ ...prev, wins: prev.wins + 1 }));
      sendTelegramMessage(`ПОБЕДА!\n\nПромокод: <code>${code}</code>\nПобед: ${score.wins + 1}`);
    } else if (result.winner === 'O') {
      setGameStatus('lost');
      setScore(prev => ({ ...prev, losses: prev.losses + 1 }));
      sendTelegramMessage(`Проигрыш\nПроигрышей: ${score.losses + 1}`);
    } else {
      setGameStatus('draw');
      sendTelegramMessage(`Ничья!`);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setGameStatus('playing');
    setShowPromo(false);
    setAnimatingSquares([]);
  };

  const renderSquare = (index) => {
    const isWinningSquare = animatingSquares.includes(index);
    const value = board[index];

    return (
      <button
        onClick={() => handleClick(index)}
        className={`
          relative w-full h-full rounded-2xl transition-all duration-300 flex items-center justify-center
          ${value ? 'bg-gradient-to-br from-pink-200 to-purple-200' : 'bg-white/80 hover:bg-white hover:scale-105'}
          ${isWinningSquare ? 'animate-pulse ring-4 ring-pink-400 ring-offset-4 ring-offset-transparent' : ''}
          shadow-lg hover:shadow-2xl
        `}
        disabled={gameStatus !== 'playing' || !isPlayerTurn}
      >
        {value === 'X' && <Heart className="w-20 h-20 text-pink-500 fill-pink-500 animate-bounce" />}
        {value === 'O' && <Sparkles className="w-20 h-20 text-purple-500 animate-spin" style={{ animationDuration: '3s' }} />}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-pink-200 p-4 flex items-center justify-center">
      <div className="w-full max-w-md">

        {/* Заголовок и счёт */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Heart className="w-8 h-8 text-pink-500 fill-pink-500 animate-pulse" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              Крестики-нолики
            </h1>
            <Heart className="w-8 h-8 text-pink-500 fill-pink-500 animate-pulse" />
          </div>
          <p className="text-purple-600 text-sm font-medium">Играйте и выигрывайте промокоды!</p>
        </div>

        <div className="flex justify-center gap-4 mb-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl px-6 py-3 shadow-lg">
            <div className="text-xs text-pink-500 font-semibold">Победы</div>
            <div className="text-2xl font-bold text-pink-600">{score.wins}</div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl px-6 py-3 shadow-lg">
            <div className="text-xs text-purple-500 font-semibold">Проигрыши</div>
            <div className="text-2xl font-bold text-purple-600">{score.losses}</div>
          </div>
        </div>

        {/* Игровое поле — ГЛАВНЫЙ ФИКС ЗДЕСЬ */}
        <div className="bg-white/60 backdrop-blur-md rounded-3xl p-8 shadow-2xl mb-6">
          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto aspect-square">
            {Array(9).fill(null).map((_, i) => (
              <div key={i} className="aspect-square">
                {renderSquare(i)}
              </div>
            ))}
          </div>

          <div className="text-center mt-6">
            {gameStatus === 'playing' && (
              <p className="text-purple-600 font-medium flex items-center justify-center gap-2">
                {isPlayerTurn ? (
                  <>Ваш ход!</>
                ) : (
                  <>Думаю...</>
                )}
              </p>
            )}
          </div>
        </div>

        {/* Остальные модалки (победа, проигрыш, ничья, кнопка рестарта) — оставляем как было */}
        {showPromo && gameStatus === 'won' && (
          <div className="bg-gradient-to-br from-pink-400 to-purple-500 rounded-3xl p-8 shadow-2xl mb-6 text-center">
            <Trophy className="w-16 h-16 text-white mx-auto mb-4 animate-pulse" />
            <h2 className="text-3xl font-bold text-white mb-2">Поздравляем!</h2>
            <p className="text-pink-100 mb-4">Ваш промокод:</p>
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 mb-4">
              <div className="flex items-center justify-center gap-2">
                <Gift className="w-6 h-6 text-white" />
                <code className="text-3xl font-bold text-white tracking-widest">{promoCode}</code>
              </div>
            </div>
          </div>
        )}

        {gameStatus === 'lost' && (
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl mb-6 text-center">
            <div className="text-5xl mb-3">Не получилось...</div>
            <p className="text-purple-500">Но вы можете попробовать ещё раз!</p>
          </div>
        )}

        {gameStatus === 'draw' && (
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl mb-6 text-center">
            <div className="text-5xl mb-3">Ничья!</div>
            <p className="text-purple-500">Отличная игра! Попробуем снова?</p>
          </div>
        )}

        {gameStatus !== 'playing' && (
          <button
            onClick={resetGame}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold py-4 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Играть ещё раз
          </button>
        )}

        <div className="text-center mt-8 text-sm text-purple-400">
          <p>Сделано с 💖 для вас</p>
        </div>
      </div>
    </div>
  );
};

export default App;
