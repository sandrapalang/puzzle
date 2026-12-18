export interface PushButtonProps {
	ariaLabel: string
	label: string
	onClick: () => void
}

function PushButton({ ariaLabel, label, onClick }: PushButtonProps) {
	return (
		<button
			type="button"
			className="push-button"
			aria-label={ariaLabel}
			onClick={onClick}
		>
			<span className="push-button__bazel">
				<span className="push-button__socket">
					<span className="push-button__base">
						<span className="push-button__surface">
							<span className="push-button__label">{label}</span>
						</span>
					</span>
				</span>
			</span>
		</button>
	)
}

export default PushButton
