import { useState, useEffect } from 'react';
import axios from 'axios';
import AppLayout from '../components/AppLayout';
import { Brain, Target, Eye, Wind, ChevronLeft } from 'lucide-react';

const MentalWellnessPage = () => {
  const [activeGame, setActiveGame] = useState(null); // 'reaction', 'memory', 'stroop', 'breathing'
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState('idle'); // idle, playing, over
  const [message, setMessage] = useState('');

  // --- REACTION GAME ---
  const [targetVisible, setTargetVisible] = useState(false);
  const [targetPos, setTargetPos] = useState({ left: '50%', top: '50%' });
  const [startTime, setStartTime] = useState(0);

  // --- MEMORY MATRIX ---
  const [matrix, setMatrix] = useState([]);
  const [matrixLevel, setMatrixLevel] = useState(3);
  const [userSequence, setUserSequence] = useState([]);
  const [showSequence, setShowSequence] = useState(false);

  // --- STROOP TEST ---
  const colors = ['red', 'blue', 'green', 'yellow'];
  const [word, setWord] = useState('');
  const [color, setColor] = useState('');
  const [stroopTimer, setStroopTimer] = useState(30);

  // --- BREATHING EXERCISE ---
  const [breathPhase, setBreathPhase] = useState('Inhale');
  const [breathCount, setBreathCount] = useState(0);

  const saveScore = async (gameName, finalScore) => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;
      const token = JSON.parse(userInfo).token;
      await axios.post('/api/mental', {
        gameType: gameName,
        score: finalScore
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (error) {
      console.error('Failed to save score', error);
    }
  };

  const quitGame = () => {
    setActiveGame(null);
    setGameState('idle');
  };

  // --- GAME LOGICS ---

  // 1. REACTION
  const startReaction = () => {
    setScore(0);
    setGameState('playing');
    setMessage('Get Ready...');
    setTimeout(() => {
      setMessage('');
      popTarget();
    }, 1500);
  };

  const popTarget = () => {
    setTargetPos({
      left: `${Math.random() * 80 + 10}%`,
      top: `${Math.random() * 80 + 10}%`
    });
    setTargetVisible(true);
    setStartTime(Date.now());
  };

  const hitTarget = () => {
    if (!targetVisible) return;
    const reactionTime = Date.now() - startTime;
    setTargetVisible(false);
    
    let points = 10;
    if (reactionTime < 300) points = 100;
    else if (reactionTime < 500) points = 50;
    
    const newScore = score + points;
    setScore(newScore);

    if (newScore >= 300) {
      setGameState('over');
      setMessage(`You Win! Score: ${newScore}`);
      saveScore('Reaction Training', newScore);
    } else {
      setTimeout(popTarget, Math.random() * 1000 + 400);
    }
  };

  // 2. STROOP
  const startStroop = () => {
    setScore(0);
    setStroopTimer(15);
    setGameState('playing');
    nextStroop();
  };

  const nextStroop = () => {
    // eslint-disable-next-line react-hooks/purity
    const randomWord = colors[Math.floor(Math.random() * colors.length)];
    // eslint-disable-next-line react-hooks/purity
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    setWord(randomWord);
    setColor(randomColor);
  };

  const guessStroop = (guessedColor) => {
    if (guessedColor === color) {
      setScore(s => s + 10);
    } else {
      setScore(s => Math.max(0, s - 5));
    }
    nextStroop();
  };

  useEffect(() => {
    let interval = null;
    if (activeGame === 'stroop' && gameState === 'playing' && stroopTimer > 0) {
      interval = setInterval(() => {
        setStroopTimer(t => {
          if (t <= 1) {
            clearInterval(interval);
            setGameState('over');
            setMessage(`Time's up! Final Score: ${score}`);
            saveScore('Color Match', score);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGame, gameState, stroopTimer]);

  // 3. MEMORY
  const startMemory = () => {
    setScore(0);
    setMatrixLevel(3);
    setGameState('playing');
    generateMatrix(3);
  };

  const generateMatrix = (size) => {
    setUserSequence([]);
    const totalTiles = 9;
    const newSequence = [];
    while (newSequence.length < size) {
      const num = Math.floor(Math.random() * totalTiles);
      if (!newSequence.includes(num)) newSequence.push(num);
    }
    setMatrix(newSequence);
    setShowSequence(true);
    setTimeout(() => {
      setShowSequence(false);
    }, 1500 + size * 200);
  };

  const clickMatrix = (index) => {
    if (showSequence || gameState !== 'playing') return;
    if (matrix.includes(index)) {
      if (!userSequence.includes(index)) {
        const newSeq = [...userSequence, index];
        setUserSequence(newSeq);
        if (newSeq.length === matrix.length) {
          const newScore = score + matrixLevel * 10;
          setScore(newScore);
          setMatrixLevel(l => l + 1);
          setTimeout(() => generateMatrix(matrixLevel + 1), 1000);
        }
      }
    } else {
      setGameState('over');
      setMessage(`Wrong tile! Final Score: ${score}`);
      saveScore('Memory Matrix', score);
    }
  };

  // 4. BREATHING
  const startBreathing = () => {
    setScore(0);
    setBreathCount(0);
    setGameState('playing');
  };

  useEffect(() => {
    let interval = null;
    if (activeGame === 'breathing' && gameState === 'playing') {
      interval = setInterval(() => {
        setBreathPhase(p => p === 'Inhale' ? 'Exhale' : 'Inhale');
        setBreathCount(c => c + 1);
      }, 4000); // 4 seconds inhale, 4 seconds exhale
    }
    return () => clearInterval(interval);
  }, [activeGame, gameState]);

  useEffect(() => {
    if (activeGame === 'breathing' && breathCount >= 10 && gameState === 'playing') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGameState('over');
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setScore(100);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessage('Session Complete. You are relaxed.');
      saveScore('Breathing Exercise', 100);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [breathCount, activeGame, gameState]);

  // Renders
  const renderGameMenu = () => (
    <div className="grid md:grid-cols-2 gap-6 animate-fade-in">
      <div 
        onClick={() => setActiveGame('reaction')}
        className="glass-card-hover p-6 cursor-pointer group"
      >
        <div className="w-14 h-14 rounded-2xl bg-primary-500/20 text-primary-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
          <Target size={28} />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Reaction Training</h3>
        <p className="text-slate-400 text-sm">Test your reflexes and hand-eye coordination by catching the target quickly.</p>
      </div>
      
      <div 
        onClick={() => setActiveGame('stroop')}
        className="glass-card-hover p-6 cursor-pointer group"
      >
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
          <Eye size={28} />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Color Match</h3>
        <p className="text-slate-400 text-sm">A Stroop test variation. Match the actual color of the text, not the word!</p>
      </div>

      <div 
        onClick={() => setActiveGame('memory')}
        className="glass-card-hover p-6 cursor-pointer group"
      >
        <div className="w-14 h-14 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
          <Brain size={28} />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Memory Matrix</h3>
        <p className="text-slate-400 text-sm">Remember the pattern of illuminated tiles. It gets harder each round.</p>
      </div>

      <div 
        onClick={() => setActiveGame('breathing')}
        className="glass-card-hover p-6 cursor-pointer group"
      >
        <div className="w-14 h-14 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
          <Wind size={28} />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Mindful Breathing</h3>
        <p className="text-slate-400 text-sm">Take a minute to breathe. Follow the prompts to lower your stress levels.</p>
      </div>
    </div>
  );

  return (
    <AppLayout>
      {activeGame === null ? (
        <>
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">
              Mental Wellness
            </h1>
            <p className="text-slate-400 text-lg">Keep your mind sharp and relaxed.</p>
          </div>
          {renderGameMenu()}
        </>
      ) : (
        <div className="flex flex-col items-center animate-fade-in w-full max-w-2xl mx-auto">
          <div className="w-full flex items-center justify-between mb-8">
            <button onClick={quitGame} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
              <ChevronLeft size={20} /> Back to Games
            </button>
            <div className="text-xl font-black text-primary-400 bg-primary-500/10 px-4 py-1.5 rounded-xl border border-primary-500/20">
              Score: {score}
            </div>
          </div>

          <div className="w-full glass-card p-8 text-center min-h-[400px] flex flex-col items-center justify-center relative">
            
            {/* GAME: REACTION */}
            {activeGame === 'reaction' && (
              <>
                <h2 className="text-2xl font-bold text-white mb-4">Reaction Training</h2>
                {gameState === 'idle' && <button onClick={startReaction} className="px-8 py-3 bg-primary-600 hover:bg-primary-500 text-white font-bold rounded-xl transition-all">Start Game</button>}
                {gameState === 'playing' && (
                  <div className="w-full h-64 border-2 border-dashed border-slate-600 rounded-xl relative overflow-hidden bg-slate-800/50 mt-4">
                    {message && <div className="absolute inset-0 flex items-center justify-center text-primary-400 font-bold text-xl animate-pulse">{message}</div>}
                    {targetVisible && (
                      <button
                        onClick={hitTarget}
                        className="absolute w-14 h-14 rounded-full bg-red-500 hover:bg-red-400 shadow-[0_0_20px_rgba(239,68,68,0.5)] transition-all transform -translate-x-1/2 -translate-y-1/2 cursor-crosshair"
                        style={{ left: targetPos.left, top: targetPos.top }}
                      />
                    )}
                  </div>
                )}
              </>
            )}

            {/* GAME: STROOP */}
            {activeGame === 'stroop' && (
              <>
                <h2 className="text-2xl font-bold text-white mb-4">Color Match</h2>
                {gameState === 'idle' && <button onClick={startStroop} className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all">Start Game</button>}
                {gameState === 'playing' && (
                  <div className="flex flex-col items-center mt-4 w-full">
                    <div className="text-slate-400 font-bold mb-8 flex justify-between w-full max-w-xs">
                      <span>Time: {stroopTimer}s</span>
                    </div>
                    <div className="text-6xl font-black uppercase mb-12" style={{ color: color }}>
                      {word}
                    </div>
                    <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
                      {colors.map(c => (
                        <button key={c} onClick={() => guessStroop(c)} className="py-4 rounded-xl font-bold uppercase text-white bg-slate-700 hover:bg-slate-600 transition-colors border border-slate-600">
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* GAME: MEMORY */}
            {activeGame === 'memory' && (
              <>
                <h2 className="text-2xl font-bold text-white mb-4">Memory Matrix</h2>
                {gameState === 'idle' && <button onClick={startMemory} className="px-8 py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl transition-all">Start Game</button>}
                {gameState === 'playing' && (
                  <div className="mt-8 grid grid-cols-3 gap-3">
                    {[0,1,2,3,4,5,6,7,8].map(i => {
                      const isHighlighted = showSequence && matrix.includes(i);
                      const isSelected = !showSequence && userSequence.includes(i);
                      return (
                        <div 
                          key={i} 
                          onClick={() => clickMatrix(i)}
                          className={`w-20 h-20 sm:w-24 sm:h-24 rounded-xl cursor-pointer transition-all duration-300 ${
                            isHighlighted ? 'bg-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.6)]' :
                            isSelected ? 'bg-orange-400' :
                            'bg-slate-700 hover:bg-slate-600'
                          }`}
                        />
                      )
                    })}
                  </div>
                )}
              </>
            )}

            {/* GAME: BREATHING */}
            {activeGame === 'breathing' && (
              <>
                <h2 className="text-2xl font-bold text-white mb-4">Mindful Breathing</h2>
                {gameState === 'idle' && <button onClick={startBreathing} className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all">Start Session</button>}
                {gameState === 'playing' && (
                  <div className="flex flex-col items-center justify-center mt-12">
                    <div className={`w-48 h-48 rounded-full border-4 flex items-center justify-center transition-all duration-[4000ms] ease-in-out ${
                      breathPhase === 'Inhale' 
                        ? 'scale-150 border-blue-400 bg-blue-500/10 shadow-[0_0_40px_rgba(96,165,250,0.3)]' 
                        : 'scale-100 border-teal-500 bg-teal-500/10 shadow-[0_0_20px_rgba(20,184,166,0.2)]'
                    }`}>
                      <span className="text-2xl font-bold text-white">{breathPhase}</span>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* GAME OVER */}
            {gameState === 'over' && (
              <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center z-10 animate-fade-in">
                <h3 className="text-3xl font-black text-white mb-4">{message}</h3>
                <div className="flex gap-4">
                  <button onClick={quitGame} className="px-6 py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl">Menu</button>
                  <button onClick={() => {
                    if (activeGame === 'reaction') startReaction();
                    if (activeGame === 'stroop') startStroop();
                    if (activeGame === 'memory') startMemory();
                    if (activeGame === 'breathing') startBreathing();
                  }} className="px-6 py-2.5 bg-primary-600 hover:bg-primary-500 text-white font-bold rounded-xl">Play Again</button>
                </div>
              </div>
            )}
            
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default MentalWellnessPage;
