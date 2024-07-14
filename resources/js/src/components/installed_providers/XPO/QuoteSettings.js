import { memo, useEffect } from "react";
import { Layout, FormLayout, Checkbox, Card } from "@shopify/polaris";
import LiftGate from "./../../../components/LiftGate";
import HoldAtTerminal from "./../../../components/HoldAtTerminal";
import DeliveryEstimateOptions from "../../DeliveryEstimateOptions";
import CutOffTime from "../../CutOffTime";
const randlSettings = {
    delivery_estimate_options: 1,
    order_cut_off_time: "",
    all_week_days_select: true,
    week_days: [1, 2, 3, 4, 5],
    selected_pallet: "",
    max_weight_per_pallet: "",
    inside_delivery_as_option: false,
    hold_at_terminal: false,
    hold_at_terminal_price: "",
    hold_at_terminal_label: "",
};

function Settings({ state, setQuoteSettingsState, handleChange, id }) {
    useEffect(() => {
        setQuoteSettingsState((prevState) => ({
            ...randlSettings,
            ...prevState,
        }));
    }, [setQuoteSettingsState]);

    return (
        <>
            <DeliveryEstimateOptions
                state={state}
                handleChange={handleChange}
            />
            <CutOffTime
                state={state}
                handleChange={handleChange}
                setQuoteSettingsState={setQuoteSettingsState}
            />

            <LiftGate state={state} handleChange={handleChange} />
            <Layout.AnnotatedSection
                title="Inside delivery settings"
                description={
                    <>
                        <p>
                            <b>Offer inside delivey as an option</b> - When
                            checked, an additional option will be presented to
                            the shopper that will include the inside delivery
                            fee. The shopper will be able to choose between
                            options that exclude or include inside delivery.
                        </p>
                    </>
                }
            >
                <LegacyCard.Section>
                    <FormLayout>
                        <Checkbox
                            label="Offer inside delivery as an option"
                            checked={state.inside_delivery_as_option}
                            onChange={(checked) => {
                                handleChange(
                                    checked,
                                    "inside_delivery_as_option"
                                );
                            }}
                        />
                    </FormLayout>
                </LegacyCard.Section>
            </Layout.AnnotatedSection>
            <HoldAtTerminal state={state} handleChange={handleChange} />
        </>
    );
}

export default memo(Settings);
