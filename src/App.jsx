
import React, { useState, useEffect, useRef } from 'react'
import {
  Box,
  Button,
  Card,
  Typography,
  Grid,
  Stack,
  Chip,
} from '@mui/material'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import TimerIcon from '@mui/icons-material/Timer'
import TouchAppIcon from '@mui/icons-material/TouchApp'
import './App.css'

const emojiList = [
  '🍕', '🍔', '🍟', '🍩', '🍓',
  '🍉', '🍒', '🍦', '🍰', '🍪',
  '🥑', '🍍', '🍋', '🥝', '🍇',
]

const pairCounts = {
  1: 6,
  2: 8,
  3: 10,
}

const shuffleArray = (array) => {
  return [...array].sort(() => Math.random() - 0.5)
}

const createCards = (level) => {
  const pairs = pairCounts[level]

  const selectedEmojis = emojiList.slice(0, pairs)

  const duplicated = [...selectedEmojis, ...selectedEmojis]

  return shuffleArray(duplicated).map((emoji, index) => ({
    id: index,
    emoji,
  }))
}

function App() {
  const [level, setLevel] = useState(1)
  const [cards, setCards] = useState(() => createCards(1))
  const [selectedCards, setSelectedCards] = useState([])
  const [matchedCards, setMatchedCards] = useState([])
  const [moves, setMoves] = useState(0)
  const [score, setScore] = useState(0)
  const [time, setTime] = useState(0)
  const [gameStatus, setGameStatus] = useState('playing')

  const [bestScore, setBestScore] = useState(() => {
    return Number(localStorage.getItem('memoryBestScore')) || 0
  })

  const lockBoard = useRef(false)

  // Timer
  useEffect(() => {
    if (gameStatus !== 'playing') return

    const timer = setInterval(() => {
      setTime((prev) => prev + 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [gameStatus])

  // Check game completion
  useEffect(() => {
    if (
      cards.length > 0 &&
      matchedCards.length === cards.length
    ) {
      setGameStatus('won')

      if (score > bestScore) {
        setBestScore(score)
        localStorage.setItem('memoryBestScore', score)
      }
    }
  }, [matchedCards, cards, score, bestScore])

  // Card click
  const handleCardClick = (card) => {
    if (lockBoard.current) return
    if (gameStatus !== 'playing') return
    if (selectedCards.includes(card.id)) return
    if (matchedCards.includes(card.id)) return

    const newSelected = [...selectedCards, card.id]
    setSelectedCards(newSelected)

    // First card selected
    if (newSelected.length === 1) return

    // Two cards selected
    setMoves((prev) => prev + 1)

    const firstCard = cards.find(
      (item) => item.id === newSelected[0]
    )

    const secondCard = cards.find(
      (item) => item.id === newSelected[1]
    )

    // Match found
    if (firstCard.emoji === secondCard.emoji) {
      setMatchedCards((prev) => [...prev, firstCard.id, secondCard.id])
      setScore((prev) => prev + 100)
      setSelectedCards([])
    } else {
      // Wrong match
      lockBoard.current = true

      setScore((prev) => Math.max(0, prev - 10))

      setTimeout(() => {
        setSelectedCards([])
        lockBoard.current = false
      }, 800)
    }
  }

  // Restart current level
  const restartGame = () => {
    lockBoard.current = false
    setCards(createCards(level))
    setSelectedCards([])
    setMatchedCards([])
    setMoves(0)
    setScore(0)
    setTime(0)
    setGameStatus('playing')
  }

  // Next level
  const nextLevel = () => {
    if (level >= 3) return

    const newLevel = level + 1

    lockBoard.current = false
    setLevel(newLevel)
    setCards(createCards(newLevel))
    setSelectedCards([])
    setMatchedCards([])
    setMoves(0)
    setTime(0)
    setGameStatus('playing')
  }

  // Format timer
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`
  }

  return (
    <Box className="game-container">
      <Box className="game-content">

        {/* Header */}
        <Box className="game-header">
          <Typography className="game-title">
            <span className="title-icon">🧠</span>
            Memory Match
          </Typography>

          <Typography className="game-subtitle">
            Challenge your memory. Match all the cards!
          </Typography>
        </Box>

        {/* Score Cards */}
        <Grid container spacing={2} className="stats-grid">

          <Grid item xs={6} sm={3}>
            <Card className="stat-card">
              <EmojiEventsIcon className="stat-icon purple" />
              <Typography className="stat-label">Score</Typography>
              <Typography className="stat-value">{score}</Typography>
            </Card>
          </Grid>

          <Grid item xs={6} sm={3}>
            <Card className="stat-card">
              <TouchAppIcon className="stat-icon blue" />
              <Typography className="stat-label">Moves</Typography>
              <Typography className="stat-value">{moves}</Typography>
            </Card>
          </Grid>

          <Grid item xs={6} sm={3}>
            <Card className="stat-card">
              <TimerIcon className="stat-icon orange" />
              <Typography className="stat-label">Time</Typography>
              <Typography className="stat-value">{formatTime(time)}</Typography>
            </Card>
          </Grid>

          <Grid item xs={6} sm={3}>
            <Card className="stat-card">
              <Typography className="stat-label">Best Score</Typography>
              <Typography className="stat-value best-score">
                {bestScore}
              </Typography>
            </Card>
          </Grid>

        </Grid>

        {/* Level and restart */}
        <Box className="game-toolbar">
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label={`LEVEL ${level}`}
              className="level-chip"
            />

            <Typography className="pairs-text">
              {matchedCards.length / 2} / {cards.length / 2} pairs
            </Typography>
          </Stack>

          <Button
            variant="outlined"
            startIcon={<RestartAltIcon />}
            onClick={restartGame}
            className="restart-button"
          >
            Restart
          </Button>
        </Box>

        {/* Game Board */}
        <Box
          className={`game-board ${
            cards.length > 12 ? 'large-board' : ''
          }`}
        >
          {cards.map((card) => {
            const isFlipped =
              selectedCards.includes(card.id) ||
              matchedCards.includes(card.id)

            const isMatched = matchedCards.includes(card.id)

            return (
              <Box
                key={card.id}
                className={`game-card ${
                  isFlipped ? 'flipped' : ''
                } ${isMatched ? 'matched' : ''}`}
                onClick={() => handleCardClick(card)}
              >
                <Box className="card-inner">
                  <Box className="card-front">
                    <span>?</span>
                  </Box>

                  <Box className="card-back">
                    {card.emoji}
                  </Box>
                </Box>
              </Box>
            )
          })}
        </Box>

        {/* Win Section */}
        {gameStatus === 'won' && (
          <Box className="win-card">
            <Typography className="win-title">
              🎉 Awesome! You Won!
            </Typography>

            <Typography className="win-description">
              You matched all the cards in {moves} moves!
            </Typography>

            <Typography className="win-score">
              Final Score: {score}
            </Typography>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              justifyContent="center"
            >
              <Button
                variant="contained"
                className="play-again-button"
                onClick={restartGame}
              >
                Play Again
              </Button>

              {level < 3 && (
                <Button
                  variant="contained"
                  className="next-level-button"
                  onClick={nextLevel}
                >
                  Next Level →
                </Button>
              )}

              {level === 3 && (
                <Button
                  variant="contained"
                  className="next-level-button"
                  onClick={() => {
                    setLevel(1)
                    setCards(createCards(1))
                    setSelectedCards([])
                    setMatchedCards([])
                    setMoves(0)
                    setScore(0)
                    setTime(0)
                    setGameStatus('playing')
                  }}
                >
                  Play From Level 1
                </Button>
              )}
            </Stack>
          </Box>
        )}

        {/* Footer */}
        <Typography className="game-footer">
          ✨ Find all matching pairs to win the game!
        </Typography>

      </Box>
    </Box>
  )
}

export default App
