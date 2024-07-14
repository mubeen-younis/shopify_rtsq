import { Fragment, memo, useEffect, useState } from "react";
import {
    LegacyCard,
    FormLayout,
    Layout,
    LegacyStack,
    TextField,
    RadioButton,
} from "@shopify/polaris";
import DomesticServices from "./Services/DomesticServices";
import InternationalServices from "./Services/InternationalServices";
import DeliveryEstimateOptions from "./../../../components//DeliveryEstimateOptions";
import CutOffTime from "./../../../components//CutOffTime";
import GroundTransit from "./../../../components//GroundTransit";
import HazardousMaterial from "./../../../components//HazardousMaterial";
import { percentageValue } from "../../../utils/helper";

const prefix = "shopify_fedex_chr_";

export const markups = {
    [prefix + "ground_mark"]: "",
    [prefix + "ground_home_delivery_mark"]: "",
    [prefix + "first_overnight_mark"]: "",
    [prefix + "priority_overnight_mark"]: "",
    [prefix + "standard_overnight_mark"]: "",
    [prefix + "express_saver_mark"]: "",
    [prefix + "2_day_am_mark"]: "",
    [prefix + "international_first_mark"]: "",
    [prefix + "international_priority_express_mark"]: "",
    [prefix + "international_priority_mark"]: "",
    [prefix + "international_economy_mark"]: "",
    [prefix + "international_ground_mark"]: "",
};

const initialSettings = {
    services: {
        domestic: {},
        international: {},
        contract: {},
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
                <LegacyCard.Section>
                    <FormLayout>
                        <LegacyStack vertical>
                            <h3>
                                <b>FedEx via CH Robinson Services</b>
                            </h3>
                            <p>
                                The services selected will be offered to
                                visitors as options if they are available for
                                the origin and destination addresses and the app
                                is enabled in the corresponding shipping zone.
                            </p>
                        </LegacyStack>

                        <LegacyStack distribution="equalSpacing">
                            <DomesticServices
                                state={state}
                                setQuoteSettingsState={setQuoteSettingsState}
                            />
                            <InternationalServices
                                state={state}
                                setQuoteSettingsState={setQuoteSettingsState}
                            />
                        </LegacyStack>

                        <br />
                    </FormLayout>
                </LegacyCard.Section>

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
                    <LegacyCard.Section>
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
                    </LegacyCard.Section>
                </Layout.AnnotatedSection>
            </>
        )
    );
}

export default memo(Settings);
