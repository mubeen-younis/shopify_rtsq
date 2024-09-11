import { memo, useEffect, useState } from "react";
import { BlockStack, Card, FormLayout, InlineStack, Layout, TextField } from "@shopify/polaris";
import DomesticServices from "./Services/DomesticServices";
import DeliveryEstimateOptions from "./../../../components//DeliveryEstimateOptions";
import CutOffTime from "./../../../components//CutOffTime";
import GroundTransit from "./../../../components//GroundTransit";
import HazardousMaterial from "./../../../components//HazardousMaterial";
import { percentageValue } from "../../../utils/helper";
import InternationalServices from "./Services/InternationalServices";

const prefix = "shopify_wwex_";

export const markups = {
    [prefix + "GND_mark"]: "",
    [prefix + "3DS_mark"]: "",
    [prefix + "2DA_mark"]: "",
    [prefix + "2DM_mark"]: "",
    [prefix + "1DP_mark"]: "",
    [prefix + "1DA_mark"]: "",
    [prefix + "1DM_mark"]: "",
    //Internation services markup
    [prefix + "01_mark"]: "",
    [prefix + "05_mark"]: "",
    [prefix + "28_mark"]: "",
    [prefix + "03_mark"]: "",
    [prefix + "21_mark"]: "",
};

const initialSettings = {
    services: {
        domestic: {},
        international: {},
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
                <div style={{marginLeft:"17px"}}>
                    <FormLayout>
                        <BlockStack>
                            <h3>
                                <b>WWEX Group Small Package Services</b>
                            </h3>
                            <p>
                                The services selected will display in the cart
                                if they are available for the origin and
                                destination addresses.
                            </p>
                        </BlockStack>

                        <InlineStack  align="space-between">
                            <DomesticServices
                                state={state}
                                setQuoteSettingsState={setQuoteSettingsState}
                            />
                            <InternationalServices
                                state={state}
                                setQuoteSettingsState={setQuoteSettingsState}
                            />
                        </InlineStack>
                    </FormLayout>
                    </div>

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
                    <Card>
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
                    </Card>
                </Layout.AnnotatedSection>
            </>
        )
    );
}
export default memo(Settings);
