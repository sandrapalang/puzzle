export interface TileProps {
	value: number
	onClick: () => void
}

function Tile({ value, onClick }: TileProps) {
	const isEmpty = value === 0

	return (
		<button
			type="button"
			className={`tile${isEmpty ? ' tile--empty' : ''}`}
			data-value={value}
			onClick={onClick}
			disabled={isEmpty}
			aria-label={isEmpty ? 'empty tile' : `tile ${value}`}
		>
			<span className="tile__base">
				<span className="tile__surface">
					{!isEmpty && <span className="tile__label">{value}</span>}
				</span>
			</span>
		</button>
	)
}

export default Tile
