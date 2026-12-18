/**
 * WinDialog — deferred visual implementation.
 *
 * Figma design is not ready yet. When available, this component should:
 * - Open when the puzzle is solved
 * - Congratulate the player
 * - Show final elapsed time and move count
 * - Offer a Play again action (reuse shuffle/reset)
 * - Allow dismiss without resetting the solved board
 *
 * Until then, win state is reflected by the Solved board + frozen Display.
 */

export interface WinDialogProps {
	open: boolean
	moves: number
	elapsedSeconds: number
	onPlayAgain: () => void
	onDismiss: () => void
}

const WinDialog: (props: WinDialogProps) => null = () => null

export default WinDialog
