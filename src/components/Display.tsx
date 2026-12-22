import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import ReadOut, { type ReadOutState } from './ReadOut'

export type DisplayVariant = ReadOutState

export interface DisplayProps {
	variant: DisplayVariant
	time: string
	moves: string
	winMessage?: string | null
	winReducedMotionTitle?: string | null
	winReducedMotionDetail?: string | null
}

const WIN_SCROLL_SPEED_PX_PER_SEC = 115
const WIN_FONT_LOAD_TIMEOUT_MS = 2000

function prefersReducedMotion() {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

async function waitForWinFont(sample: string) {
	if (!document.fonts?.load) return

	let timeoutId = 0

	try {
		await Promise.race([
			document.fonts.load(`400 32px "DSEG14 Classic"`, sample),
			new Promise<void>((resolve) => {
				timeoutId = window.setTimeout(resolve, WIN_FONT_LOAD_TIMEOUT_MS)
			}),
		])
	} catch {
		// Continue with fallback metrics if the font fails to load.
	} finally {
		window.clearTimeout(timeoutId)
	}
}

function renderWinMessage(message: string) {
	return message.split('!').map((segment, index, segments) => (
		<Fragment key={`${segment}-${index}`}>
			{segment}
			{index < segments.length - 1 ? (
				<span className="display__win-mark">
					<span className="visually-hidden">!</span>
				</span>
			) : null}
		</Fragment>
	))
}

function Display({
	variant,
	time,
	moves,
	winMessage = null,
	winReducedMotionTitle = null,
	winReducedMotionDetail = null,
}: DisplayProps) {
	const viewportRef = useRef<HTMLDivElement>(null)
	const trackRef = useRef<HTMLParagraphElement>(null)
	const animationRef = useRef<Animation | null>(null)
	const pausedRef = useRef(false)
	const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)
	const [readyMessage, setReadyMessage] = useState<string | null>(null)
	const [pausedMessage, setPausedMessage] = useState<string | null>(null)
	const [scrollReadyMessage, setScrollReadyMessage] = useState<string | null>(
		null,
	)
	const showWin = Boolean(winMessage) && variant !== 'off'
	const contentReady = showWin && readyMessage === winMessage
	const paused = pausedMessage === winMessage
	const showScrollingWin = contentReady && !reducedMotion
	const showStaticWin = contentReady && reducedMotion
	const scrollReady = showScrollingWin && scrollReadyMessage === winMessage

	if (!showScrollingWin && scrollReadyMessage !== null) {
		setScrollReadyMessage(null)
	}

	useEffect(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)')
		const handleChange = () => {
			setReducedMotion(media.matches)
		}

		media.addEventListener('change', handleChange)

		return () => {
			media.removeEventListener('change', handleChange)
		}
	}, [])

	useEffect(() => {
		if (!showWin || !winMessage) return

		let cancelled = false

		waitForWinFont(winMessage).then(() => {
			if (!cancelled) setReadyMessage(winMessage)
		})

		return () => {
			cancelled = true
		}
	}, [showWin, winMessage])

	useLayoutEffect(() => {
		if (!showScrollingWin || !winMessage) return

		const viewport = viewportRef.current
		const track = trackRef.current
		if (!viewport || !track) return

		const startScroll = () => {
			const viewportWidth = viewport.clientWidth
			const trackWidth = track.scrollWidth
			if (viewportWidth <= 0 || trackWidth <= 0) return

			const durationMs =
				((viewportWidth + trackWidth) / WIN_SCROLL_SPEED_PX_PER_SEC) * 1000

			animationRef.current?.cancel()

			const animation = track.animate(
				[
					{
						transform: `translateX(${viewportWidth}px) translateY(-50%)`,
					},
					{
						transform: `translateX(${-trackWidth}px) translateY(-50%)`,
					},
				],
				{
					duration: durationMs,
					iterations: Infinity,
					easing: 'linear',
				},
			)

			if (pausedRef.current) animation.pause()
			animationRef.current = animation
			setScrollReadyMessage(winMessage)
		}

		startScroll()

		const observer = new ResizeObserver(startScroll)
		observer.observe(viewport)
		observer.observe(track)

		return () => {
			observer.disconnect()
			animationRef.current?.cancel()
			animationRef.current = null
		}
	}, [showScrollingWin, winMessage])

	useEffect(() => {
		pausedRef.current = paused

		const animation = animationRef.current
		if (!animation) return

		if (paused) animation.pause()
		else animation.play()
	}, [paused])

	const togglePaused = () => {
		if (!winMessage) return
		setPausedMessage((current) => (current === winMessage ? null : winMessage))
	}

	return (
		<section
			className={`display display--${variant}${contentReady ? ' display--won' : ''}`}
			aria-label="game display"
		>
			<div className="display__glass" ref={viewportRef}>
				<div
					className="display__metrics"
					aria-hidden={contentReady ? true : undefined}
				>
					<div className="display__field">
						<p className="display__label">Elapsed time</p>
						<ReadOut type="time" state={variant} value={time} />
					</div>
					<div className="display__field">
						<p className="display__label">Moves</p>
						<ReadOut type="move" state={variant} value={moves} />
					</div>
				</div>
				{showStaticWin && (
					<div className="display__win display__win--static" aria-hidden="true">
						<p className="display__win-title">{winReducedMotionTitle}</p>
						<p className="display__win-detail">{winReducedMotionDetail}</p>
					</div>
				)}
				{showScrollingWin && winMessage && (
					<>
						<p
							ref={trackRef}
							className={`display__win-track${scrollReady ? '' : ' display__win-track--pending'}`}
							aria-hidden="true"
						>
							{renderWinMessage(winMessage)}
						</p>
						<button
							type="button"
							className="display__win-pause"
							aria-pressed={paused}
							aria-label={
								paused ? 'Resume winning message' : 'Pause winning message'
							}
							onClick={togglePaused}
						/>
					</>
				)}
			</div>
		</section>
	)
}

export default Display
