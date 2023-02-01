import { useEffect } from "react";
import { Card, FormLayout, Layout, Stack, TextField } from "@shopify/polaris";
import GroundTransit from "./../../../components//GroundTransit";
import HazardousMaterial from "./../../../components//HazardousMaterial";
import Fedex from "./Services/Fedex";
import Purolator from "./Services/Purolator";
import DeliveryEstimateOptions from "./../../../components//DeliveryEstimateOptions";
import CutOffTime from "./../../../components//CutOffTime";
import { percentageValue } from "../../../utils/helper";

export const prefix = "trinet_";

export const markups = {
    [prefix + "FEDEX_GROUND_mark"]: "",
    [prefix + "GROUND_HOME_DELIVERY_mark"]: "",
    [prefix + "PRIORITY_OVERNIGHT_mark"]: "",
    [prefix + "STANDARD_OVERNIGHT_mark"]: "",
    [prefix + "FEDEX_2_DAY_AM_mark"]: "",
    [prefix + "FEDEX_2_DAY_mark"]: "",
    [prefix + "FEDEX_EXPRESS_SAVER_mark"]: "",
    [prefix + "INTERNATIONAL_PRIORITY_mark"]: "",
    [prefix + "INTERNATIONAL_ECONOMY_mark"]: "",
    [prefix + "worldwide_saver_mark"]: "",
    [prefix + "worldwide_express_mar"]: "",
    [prefix + "worldwide_express_plus_mark"]: "",
    [prefix + "SurePost_LT_1LB_mark"]: "",
    [prefix + "SurePost_EG_1LB_mark"]: "",
    [prefix + "SurePost_Bound_Printed_Matter_mark"]: "",
    [prefix + "SurePost_Media_mark"]: "",
    [prefix + "Ground_with_Freight_Pricing_mark"]: "",
};

const initialSettings = {
        services: {
            fedex: {},
            purolator: {},
        },
        markups,
        number_of_transit_days: "",
        ground_transit_time_restriction: 1,
        only_quote_ground_hazardous: false,
        ground_hazardous_material_fee: "",
        air_hazardous_material_fee: "",
        handling_fee: "",
    },
    services_description =
        // eslint-disable-next-line
        "The services selected will display in the cart if they are available for the origin destination addresses, \
         and if the Fedex Small Package Quotes API has been enabled for the corresponding shipping zone.";

const QuoteSettings = (props) => {
    const { state, setQuoteSettingsState, handleChange } = props;

    useEffect(() => {
        setQuoteSettingsState((prevState) => ({
            ...initialSettings,
            ...prevState,
        }));
    }, [setQuoteSettingsState]);

    return (
        <>
            <Card.Section>
                <FormLayout>
                    <Stack vertical>
                        <h3>
                            <b>Carrier Services</b>
                        </h3>
                        <p>{services_description}</p>
                    </Stack>

                    {/* Carrier Services */}
                    <Stack distribution="fillEvenly" spacing="extraLoose">
                        <Fedex
                            state={state}
                            setQuoteSettingsState={setQuoteSettingsState}
                        />

                        <Purolator
                            state={state}
                            setQuoteSettingsState={setQuoteSettingsState}
                        />
                    </Stack>
                </FormLayout>
            </Card.Section>

            <DeliveryEstimateOptions {...props} />
            <CutOffTime {...props} />
            <GroundTransit state={state} handleChange={handleChange} />
            <HazardousMaterial state={state} handleChange={handleChange} />

            <Layout.AnnotatedSection title="Other settings">
                <Card.Section>
                    <FormLayout>
                        <TextField
                            label="Handling fee / markup"
                            helpText="Amount excluding tax. Enter an amount, e.g 3.75, or a percentage, e.g, 5%. Leave
							blank to disable."
                            type="text"
                            maxLength={5}
                            value={state.handling_fee}
                            onChange={(val) => {
                                if (percentageValue(val))
                                    handleChange(val, "handling_fee");
                            }}
                        />
                    </FormLayout>
                </Card.Section>
            </Layout.AnnotatedSection>
        </>
    );
};

export default QuoteSettings;
