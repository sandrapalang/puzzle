import { useCallback, useLayoutEffect, useRef } from 'react'
import Tile from './Tile'

const SLIDE_DURATION_MS = 225
const SLIDE_EASING = 'cubic-bezier(0.36, 0, 0.36, 1)'

export interface BoardProps {
	tiles: number[][]
	solved?: boolean
	onTileClick: (row: number, column: number) => void
	onSlideSettled?: () => void
}

function tilesEqual(a: number[][], b: number[][]) {
	if (a === b) return true
	if (a.length !== b.length) return false

	for (let row = 0; row < a.length; row++) {
		if (a[row].length !== b[row].length) return false

		for (let column = 0; column < a[row].length; column++) {
			if (a[row][column] !== b[row][column]) return false
		}
	}

	return true
}

function positionsByValue(tiles: number[][]) {
	const positions = new Map<number, { row: number; column: number }>()

	tiles.forEach((rowTiles, row) => {
		rowTiles.forEach((value, column) => {
			if (value !== 0) positions.set(value, { row, column })
		})
	})

	return positions
}

function isSingleSlide(prevTiles: number[][], nextTiles: number[][]) {
	if (prevTiles.length !== nextTiles.length) return false
	if (prevTiles[0]?.length !== nextTiles[0]?.length) return false

	const prevPositions = positionsByValue(prevTiles)
	const nextPositions = positionsByValue(nextTiles)
	if (prevPositions.size !== nextPositions.size) return false

	let directionRow: number | null = null
	let directionColumn: number | null = null
	let movedCount = 0

	for (const [value, from] of prevPositions) {
		const to = nextPositions.get(value)
		if (!to) return false

		const deltaRow = to.row - from.row
		const deltaColumn = to.column - from.column
		if (deltaRow === 0 && deltaColumn === 0) continue
		if (Math.abs(deltaRow) + Math.abs(deltaColumn) !== 1) return false

		if (directionRow === null) {
			directionRow = deltaRow
			directionColumn = deltaColumn
		} else if (deltaRow !== directionRow || deltaColumn !== directionColumn) {
			return false
		}

		movedCount++
	}

	return movedCount > 0
}

function prefersReducedMotion() {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function Board({
	tiles,
	solved = false,
	onTileClick,
	onSlideSettled,
}: BoardProps) {
	const boardRef = useRef<HTMLDivElement>(null)
	const previousTilesRef = useRef(tiles)
	const firstRectsRef = useRef<Map<number, DOMRect> | null>(null)
	const animationsRef = useRef<Animation[]>([])
	const slideGenerationRef = useRef(0)

	const measureTileRects = useCallback(() => {
		const rects = new Map<number, DOMRect>()

		boardRef.current
			?.querySelectorAll<HTMLElement>('.tile[data-value]:not([data-value="0"])')
			.forEach((tile) => {
				rects.set(Number(tile.dataset.value), tile.getBoundingClientRect())
			})

		return rects
	}, [])

	const cancelAnimations = useCallback(() => {
		slideGenerationRef.current += 1
		animationsRef.current.forEach((animation) => {
			animation.cancel()
		})
		animationsRef.current = []

		boardRef.current?.querySelectorAll<HTMLElement>('.tile').forEach((tile) => {
			tile.style.zIndex = ''
			tile.style.transform = ''
		})
	}, [])

	const handleTileClick = (row: number, column: number) => {
		firstRectsRef.current = measureTileRects()
		onTileClick(row, column)
	}

	useLayoutEffect(() => {
		const previousTiles = previousTilesRef.current
		if (tilesEqual(previousTiles, tiles)) return

		previousTilesRef.current = tiles

		const firstRects = firstRectsRef.current
		firstRectsRef.current = null

		cancelAnimations()

		const notifySettled = () => {
			onSlideSettled?.()
		}

		if (
			!firstRects ||
			prefersReducedMotion() ||
			!isSingleSlide(previousTiles, tiles)
		) {
			notifySettled()
			return
		}

		const lastRects = measureTileRects()

		firstRects.forEach((firstRect, value) => {
			const lastRect = lastRects.get(value)
			const tile = boardRef.current?.querySelector<HTMLElement>(
				`.tile[data-value="${value}"]`,
			)
			if (!lastRect || !tile) return

			const deltaX = firstRect.left - lastRect.left
			const deltaY = firstRect.top - lastRect.top
			if (deltaX === 0 && deltaY === 0) return

			tile.style.zIndex = '2'

			const generation = slideGenerationRef.current
			const animation = tile.animate(
				[
					{ transform: `translate(${deltaX}px, ${deltaY}px)` },
					{ transform: 'translate(0px, 0px)' },
				],
				{
					duration: SLIDE_DURATION_MS,
					easing: SLIDE_EASING,
				},
			)

			animation.finished
				.then(() => {
					if (generation !== slideGenerationRef.current) return
					tile.style.zIndex = ''
				})
				.catch(() => undefined)

			animationsRef.current.push(animation)
		})

		const animations = animationsRef.current
		if (animations.length === 0) {
			notifySettled()
			return
		}

		const generation = slideGenerationRef.current
		Promise.all(animations.map((animation) => animation.finished))
			.then(() => {
				if (generation !== slideGenerationRef.current) return
				notifySettled()
			})
			.catch(() => undefined)
	}, [cancelAnimations, measureTileRects, onSlideSettled, tiles])

	useLayoutEffect(() => {
		const handleResize = () => {
			const shouldSettle = animationsRef.current.length > 0
			cancelAnimations()
			if (shouldSettle) onSlideSettled?.()
		}

		window.addEventListener('resize', handleResize)

		return () => {
			window.removeEventListener('resize', handleResize)
			cancelAnimations()
		}
	}, [cancelAnimations, onSlideSettled])

	return (
		<div
			ref={boardRef}
			className={`board${solved ? ' board--solved' : ''}`}
			role="grid"
			aria-label="puzzle board"
		>
			<div className="board__bazel">
				<div className="board__base">
					<div className="board__grid">
						{tiles.map((row, rowIndex) => (
							<div key={rowIndex} className="board__row" role="row">
								{row.map((value, columnIndex) => (
									<Tile
										key={`${rowIndex}-${columnIndex}`}
										value={value}
										onClick={() => handleTileClick(rowIndex, columnIndex)}
									/>
								))}
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	)
}

export default Board
