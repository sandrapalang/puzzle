import { useEffect, useRef, useState } from 'react'
import Board from '../components/Board'
import Console from '../components/Console'
import Display, { type DisplayVariant } from '../components/Display'
import PowerSwitch from '../components/PowerSwitch'
import PushButton from '../components/PushButton'
import { rows, columns } from '../config'
import {
	type MoveResult,
	EMPTY,
	columnFromIndex,
	createShuffledTilesArray,
	formatTimeHHMMSS,
	formatWinAnnouncement,
	formatWinLedMessage,
	formatWinReducedMotionSummary,
	isPuzzleSolved,
	moveInColumnTowardsEmpty,
	moveInRowTowardsEmpty,
	rowFromIndex,
	swapWithEmpty,
	toIndex,
	toMatrix,
} from '../utils/puzzle'

type GameStatus = 'playing' | 'won'

function formatMoves(moves: number): string {
	return String(Math.min(moves, 999)).padStart(3, '0')
}

function Puzzle() {
	const [tilesArray, setTilesArray] = useState<number[]>(() => {
		return createShuffledTilesArray(rows, columns)
	})

	const [gameStatus, setGameStatus] = useState<GameStatus>('playing')
	const [moves, setMoves] = useState<number>(0)
	const [startTimestampMs, setStartTimestampMs] = useState<number | null>(null)
	const [elapsedSeconds, setElapsedSeconds] = useState<number>(0)
	const [winPresentationReady, setWinPresentationReady] = useState(false)
	// TODO: Connect power state to gameplay.
	const [powerOn, setPowerOn] = useState(true)
	const winPendingRef = useRef(false)

	const tilesMatrix = toMatrix(tilesArray, columns)
	const emptyTileIndex = tilesArray.indexOf(EMPTY)
	const showWinPresentation = gameStatus === 'won' && winPresentationReady
	const winLedMessage = formatWinLedMessage(moves, elapsedSeconds)
	const winAnnouncement = formatWinAnnouncement(moves, elapsedSeconds)
	const winReducedMotionSummary = formatWinReducedMotionSummary(
		moves,
		elapsedSeconds,
	)

	const displayVariant: DisplayVariant = !powerOn
		? 'off'
		: startTimestampMs === null && gameStatus === 'playing'
			? 'idle'
			: 'running'

	const handleResetClick = () => {
		const nextTilesArray = createShuffledTilesArray(rows, columns)

		winPendingRef.current = false
		setTilesArray(nextTilesArray)
		setGameStatus('playing')
		setWinPresentationReady(false)
		setMoves(0)
		setStartTimestampMs(null)
		setElapsedSeconds(0)
	}

	const handleSlideSettled = () => {
		if (winPendingRef.current) {
			setWinPresentationReady(true)
		}
	}

	const handleTileClick = (row: number, column: number) => {
		if (gameStatus === 'won') return

		const clickedTileIndex = toIndex(row, column, columns)
		if (clickedTileIndex === emptyTileIndex) return

		const emptyTileRow = rowFromIndex(emptyTileIndex, columns)
		const emptyTileColumn = columnFromIndex(emptyTileIndex, columns)

		const isNeighbor =
			Math.abs(row - emptyTileRow) + Math.abs(column - emptyTileColumn) === 1

		let result: MoveResult | null = null

		if (isNeighbor) {
			result = swapWithEmpty(tilesArray, clickedTileIndex, emptyTileIndex)
		} else {
			result = moveInRowTowardsEmpty(
				tilesArray,
				clickedTileIndex,
				emptyTileIndex,
				columns,
			)

			if (!result) {
				result = moveInColumnTowardsEmpty(
					tilesArray,
					clickedTileIndex,
					emptyTileIndex,
					columns,
				)
			}
		}

		if (!result) return

		if (startTimestampMs === null) {
			setStartTimestampMs(Date.now())
		}

		setTilesArray(result.nextTilesArray)
		setMoves((prevMoves) => prevMoves + 1)

		if (isPuzzleSolved(result.nextTilesArray)) {
			winPendingRef.current = true
			setGameStatus('won')
		}
	}

	useEffect(() => {
		if (gameStatus !== 'playing') return
		if (startTimestampMs === null) return

		const intervalId = window.setInterval(() => {
			setElapsedSeconds(Math.floor((Date.now() - startTimestampMs) / 1000))
		}, 1000)

		return () => window.clearInterval(intervalId)
	}, [gameStatus, startTimestampMs])

	return (
		<div className="puzzle">
			<Console>
				<Display
					variant={displayVariant}
					time={formatTimeHHMMSS(elapsedSeconds)}
					moves={formatMoves(moves)}
					winMessage={showWinPresentation ? winLedMessage : null}
					winReducedMotionTitle={
						showWinPresentation ? winReducedMotionSummary.title : null
					}
					winReducedMotionDetail={
						showWinPresentation ? winReducedMotionSummary.detail : null
					}
				/>
				<Board
					tiles={tilesMatrix}
					solved={gameStatus === 'won'}
					onTileClick={handleTileClick}
					onSlideSettled={handleSlideSettled}
				/>
				<div className="console__controls">
					<PowerSwitch
						on={powerOn}
						onToggle={() => setPowerOn((prev) => !prev)}
					/>
					<PushButton
						ariaLabel={
							showWinPresentation ? 'play again button' : 'shuffle button'
						}
						label={showWinPresentation ? 'PLAY AGAIN' : 'SHUFFLE'}
						onClick={handleResetClick}
					/>
				</div>
			</Console>
			{showWinPresentation && (
				<p className="visually-hidden" role="status">
					{winAnnouncement}
				</p>
			)}
		</div>
	)
}

export default Puzzle
