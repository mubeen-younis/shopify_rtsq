import { useSelector } from "react-redux";
import { Layout, FormLayout, Checkbox } from "@shopify/polaris";
import DESCRIPTIONS from "../Constants/descriptions";
import "./component.css";

const LiftGate = ({ handleChange, state }) => {
    const { radSettings } = useSelector((state) => state.app);

    return (
        <Layout.AnnotatedSection
            title="Lift gate settings"
            description={
                <>
                    <p>
                        <b>Always quote lift gate delivery</b> -{" "}
                        {DESCRIPTIONS.quote_lift_gate}
                    </p>
                    <p>
                        <b>Offer lift gate delivery as an option</b> -{" "}
                        {DESCRIPTIONS.offer_lift_gate}
                    </p>
                    <p>
                        <b>
                            Always include lift gate delivery when a residential
                            address is detected
                        </b>{" "}
                        - {DESCRIPTIONS.include_lift_gate_delivery}
                    </p>
                </>
            }
        >
                <FormLayout>
                    <div className="lift_gate_div">
                    <Checkbox
                        label="Always quote lift gate delivery"
                        checked={state.always_quote_lift_gate_delivery}
                        onChange={(e) => {
                            handleChange(e, "always_quote_lift_gate_delivery");
                            handleChange(false, "offer_lift_gate_delivery");
                            handleChange(
                                false,
                                "auto_detected_residential_addresses_Lfg"
                            );
                        }}
                    />
                    </div>
                </FormLayout>

                <FormLayout>
                    <Checkbox
                        label="Offer lift gate delivery as an option"
                        checked={state.offer_lift_gate_delivery}
                        onChange={(e) => {
                            handleChange(e, "offer_lift_gate_delivery");
                            handleChange(
                                false,
                                "always_quote_lift_gate_delivery"
                            );
                        }}
                    />
                </FormLayout>

                <FormLayout>
                    <Checkbox
                        label="Always include lift gate delivery when a residential address is detected"
                        name="auto_detected_residential_addresses_Lfg"
                        checked={state.auto_detected_residential_addresses_Lfg}
                        disabled={!radSettings.residential_delivery_auto_detect}
                        onChange={(e) => {
                            handleChange(
                                e,
                                "auto_detected_residential_addresses_Lfg"
                            );
                            handleChange(
                                false,
                                "always_quote_lift_gate_delivery"
                            );
                        }}
                        error={
                            !radSettings.residential_delivery_auto_detect
                                ? "This option is only available when auto detect residential address settings is enabled."
                                : false
                        }
                    />
                </FormLayout>
        </Layout.AnnotatedSection>
    );
};

export default LiftGate;
