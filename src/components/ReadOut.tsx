export type ReadOutType = 'time' | 'move'
export type ReadOutState = 'off' | 'idle' | 'running'

export interface ReadOutProps {
	type: ReadOutType
	state: ReadOutState
	value: string
}

function ReadOut({ type, state, value }: ReadOutProps) {
	const inactiveMask = type === 'time' ? '88:88:88' : '888'
	const isOff = state === 'off'

	return (
		<div
			className={`readout readout--${type}${isOff ? ' readout--off' : ''}`}
			aria-hidden={isOff}
		>
			<span className="readout__inactive" aria-hidden="true">
				{inactiveMask}
			</span>
			<span className="readout__active">{isOff ? '' : value}</span>
		</div>
	)
}

export default ReadOut
