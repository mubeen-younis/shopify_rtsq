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
import ContractServices from "./Services/ContractServices";
import { percentageValue } from "../../../utils/helper";

const prefix = "shopify_UPS_";

export const markups = {
    [prefix + "Ground_mark"]: "",
    [prefix + "2nd_Day_PM_mark"]: "",
    [prefix + "2nd_Day_AM_mark"]: "",
    [prefix + "Next_Day_Air_Saver_mark"]: "",
    [prefix + "Next_Day_Air_mark"]: "",
    [prefix + "Next_Day_Early_AM_mark"]: "",
    [prefix + "3_Day_Select_mark"]: "",
    [prefix + "standard_to_canada_mark"]: "",
    [prefix + "worldwide_expedited_mark"]: "",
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
                                <b>UPS Services</b>
                            </h3>
                            <p>
                                The services selected will display in the cart
                                if they are available for the origin and
                                destination addresses, and if the UPS Small
                                Package Quotes API has been enabled for the
                                corresponding shipping zone.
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
                        <Fragment>
                            <h2 className="Polaris-Heading">
                                UPS contract services
                            </h2>
                            <p>
                                To have access to UPS contract services, they
                                must be enabled on your account.
                            </p>

                            <LegacyStack distribution="equalSpacing">
                                <LegacyStack.Item>
                                    <ContractServices
                                        state={state}
                                        setQuoteSettingsState={
                                            setQuoteSettingsState
                                        }
                                    />
                                </LegacyStack.Item>
                                <LegacyStack.Item></LegacyStack.Item>
                            </LegacyStack>
                        </Fragment>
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

                <Layout.AnnotatedSection title="Rate source">
                    <LegacyCard.Section>
                        <FormLayout>
                            <RadioButton
                                label="Use my negotiated rates."
                                checked={state.negotiated_rates === 1 || false}
                                onChange={(val) =>
                                    handleChange(1, "negotiated_rates")
                                }
                            />
                            <RadioButton
                                label="Use retail (list) rates."
                                checked={state.negotiated_rates === 2 || false}
                                onChange={(val) =>
                                    handleChange(2, "negotiated_rates")
                                }
                            />
                        </FormLayout>
                    </LegacyCard.Section>
                </Layout.AnnotatedSection>
            </>
        )
    );
}
export default memo(Settings);
