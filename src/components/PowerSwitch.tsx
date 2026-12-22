export interface PowerSwitchProps {
	on: boolean
	onToggle: () => void
}

function PowerSwitch({ on, onToggle }: PowerSwitchProps) {
	return (
		<button
			type="button"
			className={`power-switch${on ? ' power-switch--on' : ' power-switch--off'}`}
			aria-label="power switch"
			aria-pressed={on}
			onClick={onToggle}
		>
			<span className="power-switch__label">Power</span>
			<span className="power-switch__bezel">
				<span
					className={`power-switch__track power-switch__track--${on ? 'on' : 'off'}`}
				>
					<span className="power-switch__thumb" aria-hidden="true">
						<span className="power-switch__ridge" />
						<span className="power-switch__ridge" />
						<span className="power-switch__ridge" />
						<span className="power-switch__ridge power-switch__ridge--desktop" />
					</span>
				</span>
			</span>
			<span className="power-switch__states" aria-hidden="true">
				<span>Off</span>
				<span>On</span>
			</span>
		</button>
	)
}

export default PowerSwitch
