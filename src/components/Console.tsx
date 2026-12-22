import type { ReactNode } from 'react'

export interface ConsoleProps {
	children: ReactNode
}

function Console({ children }: ConsoleProps) {
	return (
		<div className="console">
			<div className="console__body">{children}</div>
		</div>
	)
}

export default Console
