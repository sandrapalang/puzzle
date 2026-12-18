import ReadOut, { type ReadOutState } from './ReadOut'

export type DisplayVariant = ReadOutState

export interface DisplayProps {
	variant: DisplayVariant
	time: string
	moves: string
}

function Display({ variant, time, moves }: DisplayProps) {
	return (
		<section
			className={`display display--${variant}`}
			aria-label="game display"
		>
			<div className="display__glass">
				<div className="display__field">
					<p className="display__label">Elapsed time</p>
					<ReadOut type="time" state={variant} value={time} />
				</div>
				<div className="display__field">
					<p className="display__label">Moves</p>
					<ReadOut type="move" state={variant} value={moves} />
				</div>
			</div>
		</section>
	)
}

export default Display
