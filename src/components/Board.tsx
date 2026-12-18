import Tile from './Tile'

export interface BoardProps {
	tiles: number[][]
	solved?: boolean
	onTileClick: (row: number, column: number) => void
}

function Board({ tiles, solved = false, onTileClick }: BoardProps) {
	return (
		<div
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
										onClick={() => onTileClick(rowIndex, columnIndex)}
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
