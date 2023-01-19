import { Fragment, useEffect } from 'react'
import DeliveryEstimateOptions from './../../../components//DeliveryEstimateOptions'
import CutOffTime from './../../../components//CutOffTime'
import HoldAtTerminal from './../../../components//HoldAtTerminal'

const estesSettings = {
	hold_at_terminal: false,
	hold_at_terminal_price: '',
}

const QuoteSettings = props => {
	const { state, setQuoteSettingsState, handleChange } = props
	useEffect(() => {
		setQuoteSettingsState(prevState => ({
			...estesSettings,
			...prevState,
		}))
	}, [setQuoteSettingsState])

	return (
		<Fragment>
			<DeliveryEstimateOptions {...props} />
			<CutOffTime {...props} />
			<HoldAtTerminal state={state} handleChange={handleChange} />
		</Fragment>
	)
}

export default QuoteSettings
