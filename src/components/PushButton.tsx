import {
	useEffect,
	useRef,
	useState,
	type KeyboardEvent,
	type PointerEvent,
} from 'react'

const PRESSED_DURATION_MS = 380

export interface PushButtonProps {
	ariaLabel: string
	label: string
	onClick: () => void
}

function PushButton({ ariaLabel, label, onClick }: PushButtonProps) {
	const [pressed, setPressed] = useState(false)
	const timeoutRef = useRef<number | null>(null)

	const clearPressedTimeout = () => {
		if (timeoutRef.current !== null) {
			window.clearTimeout(timeoutRef.current)
			timeoutRef.current = null
		}
	}

	const releasePressedAfterDelay = () => {
		clearPressedTimeout()
		timeoutRef.current = window.setTimeout(() => {
			timeoutRef.current = null
			setPressed(false)
		}, PRESSED_DURATION_MS)
	}

	useEffect(() => {
		return () => {
			clearPressedTimeout()
		}
	}, [])

	const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
		if (event.button !== 0) return

		event.currentTarget.setPointerCapture(event.pointerId)
		clearPressedTimeout()
		setPressed(true)
	}

	const handlePointerUp = () => {
		releasePressedAfterDelay()
	}

	const isActivationKey = (event: KeyboardEvent<HTMLButtonElement>) => {
		return event.key === 'Enter' || event.key === ' ' || event.code === 'Space'
	}

	const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (!isActivationKey(event)) return

		clearPressedTimeout()
		setPressed(true)
	}

	const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (!isActivationKey(event)) return

		releasePressedAfterDelay()
	}

	const handleClick = () => {
		onClick()
		setPressed(true)
		releasePressedAfterDelay()
	}

	return (
		<button
			type="button"
			className={`push-button${pressed ? ' push-button--pressed' : ''}`}
			aria-label={ariaLabel}
			onClick={handleClick}
			onKeyDown={handleKeyDown}
			onKeyUp={handleKeyUp}
			onPointerCancel={handlePointerUp}
			onPointerDown={handlePointerDown}
			onPointerUp={handlePointerUp}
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
