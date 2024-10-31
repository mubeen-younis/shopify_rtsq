import { Layout, FormLayout, Checkbox } from "@shopify/polaris";
import DESCRIPTIONS from "../Constants/descriptions";

const AppointmentDelivery = ({ handleChange, state }) => {
    return (
        <Layout.AnnotatedSection
            title="Appointment delivery settings"
            description={
                <>
                    <p>
                        <b>Always quote appointment delivery</b> -{" "}
                        {DESCRIPTIONS.quote_appointment_delivery}
                    </p>
                    <p>
                        <b>Offer appointment delivery as an option</b> -{" "}
                        {DESCRIPTIONS.offer_appointment_delivery}
                    </p>
                </>
            }
        >
            <FormLayout>
                <div className="lift_gate_div">
                    <Checkbox
                        label="Always quote appointment delivery"
                        checked={state?.always_quote_appointment_delivery}
                        onChange={(e) => {
                            handleChange(
                                e,
                                "always_quote_appointment_delivery"
                            );
                            handleChange(
                                false,
                                "appointment_delivery_as_option"
                            );
                        }}
                    />
                </div>
            </FormLayout>

            <FormLayout>
                <Checkbox
                    label="Offer appointment delivery as an option"
                    checked={state.appointment_delivery_as_option}
                    onChange={(e) => {
                        handleChange(e, "appointment_delivery_as_option");
                        handleChange(
                            false,
                            "always_quote_appointment_delivery"
                        );
                    }}
                />
            </FormLayout>
        </Layout.AnnotatedSection>
    );
};

export default AppointmentDelivery;
