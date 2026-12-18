import { useEffect, useState } from 'react'
import Board from '../components/Board'
import Console from '../components/Console'
import Display, { type DisplayVariant } from '../components/Display'
import PowerSwitch from '../components/PowerSwitch'
import PushButton from '../components/PushButton'
import WinDialog from '../components/WinDialog'
import { rows, columns } from '../config'
import {
	type MoveResult,
	EMPTY,
	columnFromIndex,
	createShuffledTilesArray,
	formatTimeHHMMSS,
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
	// TODO: Connect power state to gameplay.
	const [powerOn, setPowerOn] = useState(true)

	const tilesMatrix = toMatrix(tilesArray, columns)
	const emptyTileIndex = tilesArray.indexOf(EMPTY)

	const displayVariant: DisplayVariant = !powerOn
		? 'off'
		: startTimestampMs === null && gameStatus === 'playing'
			? 'idle'
			: 'running'

	const handleResetClick = () => {
		const nextTilesArray = createShuffledTilesArray(rows, columns)

		setTilesArray(nextTilesArray)
		setGameStatus('playing')
		setMoves(0)
		setStartTimestampMs(null)
		setElapsedSeconds(0)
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
				/>
				<Board
					tiles={tilesMatrix}
					solved={gameStatus === 'won'}
					onTileClick={handleTileClick}
				/>
				<div className="console__controls">
					<PowerSwitch
						on={powerOn}
						onToggle={() => setPowerOn((prev) => !prev)}
					/>
					<PushButton
						ariaLabel="shuffle button"
						label="SHUFFLE"
						onClick={handleResetClick}
					/>
				</div>
			</Console>
			{/* Visual WinDialog deferred until Figma design is ready. */}
			<WinDialog
				open={false}
				moves={moves}
				elapsedSeconds={elapsedSeconds}
				onPlayAgain={handleResetClick}
				onDismiss={() => undefined}
			/>
		</div>
	)
}

export default Puzzle
