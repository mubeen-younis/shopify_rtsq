import { memo, useEffect, useState } from "react";
import { Card, FormLayout, Layout, Stack, TextField } from "@shopify/polaris";
import DomesticServices from "./Services/DomesticServices";
import DeliveryEstimateOptions from "./../../../components//DeliveryEstimateOptions";
import CutOffTime from "./../../../components//CutOffTime";
import GroundTransit from "./../../../components//GroundTransit";
import HazardousMaterial from "./../../../components//HazardousMaterial";
import { percentageValue } from "../../../utils/helper";

const prefix = "shopify_wwex_";

export const markups = {
    [prefix + "ground_mark"]: "",
    [prefix + "2nd_Day_Air_mark"]: "",
    [prefix + "2nd_Day_Air_Early_mark"]: "",
    [prefix + "Next_Day_Air_Saver_mark"]: "",
    [prefix + "Next_Day_Air_mark"]: "",
    [prefix + "Next_Day_Early_AM_mark"]: "",
    [prefix + "3_Day_Select_mark"]: "",
};

const initialSettings = {
    services: {
        domestic: {},
    },
    markups,
    delivery_estimate_options: 1,
    order_cut_off_time: "",
    fulfillment_offset_days: "",
    all_week_days_select: true,
    week_days: [1, 2, 3, 4, 5],
    number_of_transit_days: "",
    ground_transit_time_restriction: 1,
    only_quote_ground_hazardous: false,
    ground_hazardous_material_fee: "",
    air_hazardous_material_fee: "",
    handling_fee: "",
    negotiated_rates: 1,
};

function Settings({ state, setQuoteSettingsState, handleChange }) {
    const [loadState, setLoadState] = useState(false);

    useEffect(() => {
        setQuoteSettingsState((prevState) => ({
            ...initialSettings,
            ...prevState,
        }));

        setLoadState(true);
    }, [setQuoteSettingsState]);

    return (
        loadState && (
            <>
                <Card.Section>
                    <FormLayout>
                        <Stack vertical>
                            <h3>
                                <b>UPS Services</b>
                            </h3>
                            <p>
                                The services selected will display in the cart
                                if they are available for the origin and
                                destination addresses, and if the UPS Small
                                Package Quotes API has been enabled for the
                                corresponding shipping zone.
                            </p>
                        </Stack>

                        <Stack distribution="equalSpacing">
                            <DomesticServices
                                state={state}
                                setQuoteSettingsState={setQuoteSettingsState}
                            />
                        </Stack>
                    </FormLayout>
                </Card.Section>

                <DeliveryEstimateOptions
                    state={state}
                    handleChange={handleChange}
                />
                <CutOffTime
                    state={state}
                    handleChange={handleChange}
                    setQuoteSettingsState={setQuoteSettingsState}
                />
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
                                //pattern='[0-9+.?(0-9){2}?]+%?$'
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
        )
    );
}
export default memo(Settings);
