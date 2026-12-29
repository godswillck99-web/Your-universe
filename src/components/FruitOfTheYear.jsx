import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Apple,
  Clock3,
  Crown,
  LoaderCircle,
  LockKeyhole,
  RefreshCw,
  Sparkles,
  Vote,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const POLL_END = new Date('2027-01-01T00:00:00+01:00').getTime()
const REFRESH_INTERVAL = 15000

const FRUITS = [
  { name: 'Mango', emoji: '🥭' },
  { name: 'Pineapple', emoji: '🍍' },
  { name: 'Watermelon', emoji: '🍉' },
  { name: 'Strawberry', emoji: '🍓' },
  { name: 'Banana', emoji: '🍌' },
  { name: 'Orange', emoji: '🍊' },
  { name: 'Grapes', emoji: '🍇' },
  { name: 'Apple', emoji: '🍎' },
  { name: 'Avocado', emoji: '🥑' },
  { name: 'Papaya', emoji: '🍈' },
]

const EMPTY_TOTALS = Object.fromEntries(FRUITS.map((fruit) => [fruit.name, 0]))

function formatTime(milliseconds) {
  if (milliseconds <= 0) return '00:00:00:00'

  const days = Math.floor(milliseconds / 86400000)
  const hours = Math.floor((milliseconds % 86400000) / 3600000)
  const minutes = Math.floor((milliseconds % 3600000) / 60000)
  const seconds = Math.floor((milliseconds % 60000) / 1000)

  return [days, hours, minutes, seconds]
    .map((number) => String(number).padStart(2, '0'))
    .join(':')
}

function FruitOfTheYear() {
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const [selected, setSelected] = useState([])
  const [totals, setTotals] = useState(EMPTY_TOTALS)
  const [timeLeft, setTimeLeft] = useState(POLL_END - Date.now())
  const [submitted, setSubmitted] = useState(false)
  const [checkingSubmission, setCheckingSubmission] = useState(true)
  const [loadingTotals, setLoadingTotals] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const pollClosed = timeLeft <= 0

  const loadTotals = useCallback(async () => {
    const { data, error: totalsError } = await supabase.rpc('get_fruit_vote_totals')

    if (totalsError) {
      console.error('Could not load fruit vote totals:', totalsError)
      setError('Vote totals could not be loaded. Please refresh the page.')
      return
    }

    const nextTotals = { ...EMPTY_TOTALS }
    for (const row of data ?? []) {
      if (Object.prototype.hasOwnProperty.call(nextTotals, row.fruit)) {
        nextTotals[row.fruit] = Number(row.votes) || 0
      }
    }

    setTotals(nextTotals)
    setError('')
  }, [])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(POLL_END - Date.now())
    }, 1000)

    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    let active = true

    const refresh = async () => {
      if (active) await loadTotals()
      if (active) setLoadingTotals(false)
    }

    refresh()
    const interval = window.setInterval(refresh, REFRESH_INTERVAL)

    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [loadTotals])

  useEffect(() => {
    let active = true

    const checkExistingSubmission = async () => {
      setCheckingSubmission(true)
      setSubmitted(false)
      setSelected([])

      if (!isAuthenticated || !user) {
        if (active) setCheckingSubmission(false)
        return
      }

      const { data, error: lookupError } = await supabase
        .from('fruit_submissions')
        .select('selected_fruits')
        .eq('user_id', user.id)
        .maybeSingle()

      if (!active) return

      if (lookupError) {
        console.error('Could not check existing fruit submission:', lookupError)
        setError('We could not check whether you have already voted. Please try again.')
      } else if (data) {
        setSubmitted(true)
        setSelected(data.selected_fruits ?? [])
      }

      setCheckingSubmission(false)
    }

    if (!authLoading) checkExistingSubmission()

    return () => {
      active = false
    }
  }, [authLoading, isAuthenticated, user])

  const totalVotes = useMemo(
    () => Object.values(totals).reduce((sum, votes) => sum + votes, 0),
    [totals]
  )

  const sortedFruits = useMemo(
    () => [...FRUITS].sort((a, b) => totals[b.name] - totals[a.name] || a.name.localeCompare(b.name)),
    [totals]
  )

  const toggleFruit = (fruitName) => {
    if (pollClosed || submitted || submitting || !isAuthenticated || checkingSubmission) return

    setSelected((previous) => {
      if (previous.includes(fruitName)) {
        return previous.filter((fruit) => fruit !== fruitName)
      }
      if (previous.length >= 3) return previous
      return [...previous, fruitName]
    })
  }

  const handleVote = async () => {
    if (!isAuthenticated || !user || selected.length === 0 || pollClosed || submitting || submitted) return

    setSubmitting(true)
    setError('')
    setSuccessMessage('')

    const { error: insertError } = await supabase
      .from('fruit_submissions')
      .insert({
        user_id: user.id,
        selected_fruits: selected,
      })

    if (insertError) {
      console.error('Fruit vote submission failed:', insertError)
      if (insertError.code === '23505') {
        setSubmitted(true)
        setError('A vote has already been submitted from this account.')
      } else {
        setError(insertError.message || 'Your vote could not be submitted. Please try again.')
      }
    } else {
      setSubmitted(true)
      setSuccessMessage('Your vote has been securely recorded. Thank you for participating!')
      await loadTotals()
    }

    setSubmitting(false)
  }

  return (
    <section
      id="fruit-of-the-year"
      className="relative z-10 mx-auto mt-32 max-w-6xl px-6"
    >
      <div className="mb-12 text-center">
        <div
          className="mb-5 inline-flex items-center gap-2 rounded-full border px-5 py-2 text-xs tracking-[0.2em]"
          style={{ borderColor: 'var(--accent-color)', color: 'var(--accent-color)' }}
        >
          <Sparkles size={14} />
          THE PEOPLE'S CHOICE
        </div>

        <h2
          className="text-3xl font-black tracking-wide sm:text-5xl"
          style={{ fontFamily: "'Orbitron', sans-serif" }}
        >
          FRUIT OF THE{' '}
          <span style={{ color: 'var(--accent-color)' }}>YEAR</span>
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/50">
          Ten fruits. One title. Cast your votes and help decide which fruit deserves to be crowned the champion of 2027.
        </p>
      </div>

      <div className="mb-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
        <div className="mb-3 flex items-center justify-center gap-2 text-xs tracking-[0.2em] text-white/40">
          <Clock3 size={15} />
          {pollClosed ? 'VOTING HAS CLOSED' : 'VOTING ENDS IN'}
        </div>
        <div
          className="text-3xl font-bold tracking-widest sm:text-5xl"
          style={{ color: 'var(--accent-color)' }}
        >
          {pollClosed ? 'CLOSED' : formatTime(timeLeft)}
        </div>
        <p className="mt-3 text-xs text-white/30">JANUARY 1, 2027 · 12:00 AM WAT</p>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold">Choose your favourites</h3>
          <p className="mt-1 text-xs text-white/40">You can select up to 3 fruits.</p>
        </div>
        <div
          className="rounded-full border px-4 py-2 text-xs"
          style={{ borderColor: 'var(--accent-color)', color: 'var(--accent-color)' }}
        >
          {selected.length}/3 SELECTED
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {FRUITS.map((fruit) => {
          const isSelected = selected.includes(fruit.name)
          const votes = totals[fruit.name]
          const percentage = totalVotes ? (votes / totalVotes) * 100 : 0
          const disabled = pollClosed || submitted || submitting || !isAuthenticated || checkingSubmission

          return (
            <motion.button
              key={fruit.name}
              type="button"
              whileHover={disabled ? undefined : { y: -5 }}
              whileTap={disabled ? undefined : { scale: 0.97 }}
              onClick={() => toggleFruit(fruit.name)}
              disabled={disabled}
              className="relative overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-75"
              style={{
                borderColor: isSelected ? 'var(--accent-color)' : 'rgba(255,255,255,0.1)',
                background: isSelected ? 'rgba(212,175,55,0.09)' : 'rgba(255,255,255,0.025)',
                boxShadow: isSelected ? '0 0 25px color-mix(in srgb, var(--accent-color) 18%, transparent)' : 'none',
              }}
            >
              <div className="mb-5 flex items-start justify-between">
                <span className="text-4xl">{fruit.emoji}</span>
                {isSelected && (
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-black"
                    style={{ background: 'var(--accent-color)' }}
                  >
                    ✓
                  </span>
                )}
              </div>
              <h4 className="font-bold">{fruit.name}</h4>
              <div className="mt-4 flex items-center justify-between text-xs text-white/40">
                <span>{loadingTotals ? 'Loading…' : `${votes.toLocaleString()} votes`}</span>
                <span>{totalVotes ? `${percentage.toFixed(1)}%` : '0.0%'}</span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full transition-all duration-500"
                  style={{ width: `${percentage}%`, background: 'var(--accent-color)' }}
                />
              </div>
            </motion.button>
          )
        })}
      </div>

      <div className="mt-10 text-center">
        {submitted ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <Sparkles className="mx-auto mb-3" style={{ color: 'var(--accent-color)' }} size={28} />
            <h3 className="text-lg font-bold">Vote already recorded</h3>
            <p className="mt-2 text-sm text-white/40">
              {successMessage || 'This account has already submitted its Fruit of the Year vote.'}
            </p>
          </div>
        ) : !isAuthenticated ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <LockKeyhole className="mx-auto mb-3" style={{ color: 'var(--accent-color)' }} size={25} />
            <h3 className="text-lg font-bold">Sign in to cast your vote</h3>
            <p className="mt-2 text-sm text-white/40">
              Your account keeps your vote unique. Use the sign-in button in the navigation bar to continue.
            </p>
          </div>
        ) : (
          <>
            <button
              onClick={handleVote}
              disabled={selected.length === 0 || pollClosed || submitting || checkingSubmission}
              className="inline-flex items-center gap-3 rounded-full px-9 py-4 text-sm font-bold text-black transition-all hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
              style={{ background: 'var(--accent-color)' }}
            >
              {submitting ? <LoaderCircle size={18} className="animate-spin" /> : <Vote size={18} />}
              {submitting ? 'SUBMITTING…' : 'SUBMIT MY VOTE'}
            </button>
            <p className="mt-4 text-xs text-white/30">Select at least one fruit to continue.</p>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="mx-auto mt-5 max-w-xl text-center text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="mt-20">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Crown size={25} style={{ color: 'var(--accent-color)' }} />
            <div>
              <h3 className="text-2xl font-bold">Current standings</h3>
              <p className="mt-1 text-xs text-white/40">
                {loadingTotals ? 'Loading live vote totals…' : `${totalVotes.toLocaleString()} total votes`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadTotals}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs text-white/50 transition hover:border-white/25 hover:text-white"
          >
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        <div className="space-y-3">
          {sortedFruits.map((fruit, index) => {
            const votes = totals[fruit.name]
            const percentage = totalVotes ? (votes / totalVotes) * 100 : 0

            return (
              <div key={fruit.name} className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 text-xs text-white/30">{String(index + 1).padStart(2, '0')}</span>
                    <span className="text-2xl">{fruit.emoji}</span>
                    <span className="text-sm font-semibold">{fruit.name}</span>
                  </div>
                  <span className="text-sm font-bold" style={{ color: 'var(--accent-color)' }}>
                    {votes.toLocaleString()}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${percentage}%`, background: 'var(--accent-color)' }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <p className="mt-5 text-center text-[10px] tracking-wider text-white/25">
        LIVE TOTALS · UPDATED AUTOMATICALLY EVERY 15 SECONDS
      </p>
    </section>
  )
}

export default FruitOfTheYear
