import {
    Layout,
    LegacyCard,
    FormLayout,
    TextField,
    Checkbox,
} from "@shopify/polaris";

const HoldAtTerminal = ({
    state,
    handleChange,
    labelHelpText = `What the user sees during checkout, e.g. "Freight". Leave blank to display the carrier's name for the service.`,
}) => {
    return (
        <Layout.AnnotatedSection title="Hold at terminal">
            <LegacyCard.Section>
                <FormLayout>
                    <Checkbox
                        label="Offer hold at terminal as an option"
                        checked={state.hold_at_terminal}
                        onChange={(checked) =>
                            handleChange(checked, "hold_at_terminal")
                        }
                    />
                    <TextField
                        label="Label for hold at terminal option"
                        helpText={labelHelpText}
                        maxLength={50}
                        value={state?.hold_at_terminal_label}
                        onChange={(e) => {
                            handleChange(e, "hold_at_terminal_label");
                        }}
                        disabled={!state.hold_at_terminal}
                    />

                    <TextField
                        label="Markup for hold at terminal option"
                        helpText="Adjust the price of the Hold At Terminal option. Enter an amount, e.g. 3.75, or a
						percentage, e.g. 5%. Leave blank to use the price returned by the carrier. "
                        maxLength={7}
                        pattern="[0-9+.?(0-9){4}?]+%?$"
                        value={state.hold_at_terminal_price}
                        onChange={(e) => {
                            if (!isNaN(e) || e[e.length - 1] === "%")
                                handleChange(e, "hold_at_terminal_price");
                        }}
                    />
                </FormLayout>
            </LegacyCard.Section>
        </Layout.AnnotatedSection>
    );
};

export default HoldAtTerminal;
