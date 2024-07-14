import { memo, useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
    LegacyCard,
    Checkbox,
    FormLayout,
    Layout,
    RadioButton,
    LegacyStack,
    TextContainer,
    TextField,
} from "@shopify/polaris";
import AnimateHeight from "react-animate-height";
import DomesticServices from "./Services/DomesticServices";
import InternationalServices from "./Services/InternationalServices";
import OneRateServices from "./Services/OneRateServices";
import { nonNegaiveValue, percentageValue } from "../../../utils/helper";
import DeliveryEstimateOptions from "../../DeliveryEstimateOptions";
import CutOffTime from "../../CutOffTime";

export const markups = {
    GROUND_HOME_DELIVERY_mark: "",
    HOME_DELIVERY_DATE_CERTAIN_mark: "",
    HOME_DELIVERY_EVENING_mark: "",
    HOME_DELIVERY_APPOINTMENT_mark: "",
    FEDEX_GROUND_mark: "",
    FEDEX_EXPRESS_SAVER_mark: "",
    FEDEX_2_DAY_mark: "",
    FEDEX_2_DAY_AM_mark: "",
    STANDARD_OVERNIGHT_mark: "",
    PRIORITY_OVERNIGHT_mark: "",
    FIRST_OVERNIGHT_mark: "",
    SMART_POST_mark: "",
    INTERNATIONAL_DISTRIBUTION_FREIGHT_INT_mark: "",
    INTERNATIONAL_ECONOMY_INT_mark: "",
    INTERNATIONAL_ECONOMY_DISTRIBUTION_INT_mark: "",
    INTERNATIONAL_ECONOMY_FREIGHT_INT_mark: "",
    INTERNATIONAL_FIRST_INT_mark: "",
    INTERNATIONAL_PRIORITY_INT_mark: "",
    INTERNATIONAL_PRIORITY_DISTRIBUTION_INT_mark: "",
    INTERNATIONAL_PRIORITY_FREIGHT_INT_mark: "",
    PRIORITY_OVERNIGHT_INT_mark: "",
    STANDARD_OVERNIGHT_INT_mark: "",
    FEDEX_GROUND_INT_mark: "",
};

export const labels_as = {
    GROUND_HOME_DELIVERY_label: "",
    HOME_DELIVERY_DATE_CERTAIN_label: "",
    HOME_DELIVERY_EVENING_label: "",
    HOME_DELIVERY_APPOINTMENT_label: "",
    FEDEX_GROUND_label: "",
    FEDEX_EXPRESS_SAVER_label: "",
    FEDEX_2_DAY_label: "",
    FEDEX_2_DAY_AM_label: "",
    STANDARD_OVERNIGHT_label: "",
    PRIORITY_OVERNIGHT_label: "",
    FIRST_OVERNIGHT_label: "",
    SMART_POST_label: "",
    INTERNATIONAL_DISTRIBUTION_FREIGHT_INT_label: "",
    INTERNATIONAL_ECONOMY_INT_label: "",
    INTERNATIONAL_ECONOMY_DISTRIBUTION_INT_label: "",
    INTERNATIONAL_ECONOMY_FREIGHT_INT_label: "",
    INTERNATIONAL_FIRST_INT_label: "",
    INTERNATIONAL_PRIORITY_INT_label: "",
    INTERNATIONAL_PRIORITY_DISTRIBUTION_INT_label: "",
    INTERNATIONAL_PRIORITY_FREIGHT_INT_label: "",
    PRIORITY_OVERNIGHT_INT_label: "",
    STANDARD_OVERNIGHT_INT_label: "",
    FEDEX_GROUND_INT_label: "",
};

const initialSettings = {
    services: {
        domestic: {},
        one_rate: {},
        international: {},
    },
    markups,
    labels_as,
    international_service_description: "",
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
    adult_signature_required: false,
};

function Settings({ state, setQuoteSettingsState, handleChange }) {
    const [loadState, setLoadState] = useState(false);
    const { boxSizeStatus } = useSelector((state) => state.boxSizes);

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
                            <AnimateHeight
                                height={
                                    !boxSizeStatus &&
                                    state["one_rate_select_all"]
                                        ? "auto"
                                        : 0
                                }
                            >
                                <TextContainer>
                                    <p
                                        style={{
                                            backgroundColor:
                                                "rgba(246, 246, 247, 1)",
                                            padding: "10px",
                                        }}
                                    >
                                        Standard Box size feature is required
                                        for the one rate services.
                                    </p>
                                </TextContainer>
                            </AnimateHeight>
                            <h3>
                                <b>FedEx Services</b>
                            </h3>
                            <p>
                                The services selected will display in the cart
                                if they are available for the origin and
                                destination addresses, and if the Fedex Small
                                Package Quotes API has been enabled for the
                                corresponding shipping zone.
                            </p>
                        </LegacyStack>

                        <LegacyStack distribution="equalSpacing">
                            <DomesticServices
                                state={state}
                                setQuoteSettingsState={setQuoteSettingsState}
                            />
                            <OneRateServices
                                state={state}
                                setQuoteSettingsState={setQuoteSettingsState}
                                selectAll="one_rate_select_all"
                            />
                            <InternationalServices
                                state={state}
                                setQuoteSettingsState={setQuoteSettingsState}
                            />
                        </LegacyStack>
                    </FormLayout>
                </LegacyCard.Section>

                <Layout.AnnotatedSection title=" International service descriptions">
                    <LegacyCard.Section>
                        <FormLayout>
                            <TextField
                                helpText="Define a message that will be appended to the international service
                        descriptions."
                                value={state.international_service_description}
                                onChange={(val) =>
                                    handleChange(
                                        val,
                                        "international_service_description"
                                    )
                                }
                            />
                        </FormLayout>
                    </LegacyCard.Section>
                </Layout.AnnotatedSection>

                <DeliveryEstimateOptions
                    state={state}
                    handleChange={handleChange}
                />

                <CutOffTime
                    state={state}
                    handleChange={handleChange}
                    setQuoteSettingsState={setQuoteSettingsState}
                />

                <Layout.AnnotatedSection title="Ground transit time restrictions">
                    <LegacyCard.Section>
                        <FormLayout>
                            <TextField
                                label="Number of transit days"
                                helpText="Enter the number of transit days to restrict ground service to. Leave blank
                            to disable this service."
                                value={state.number_of_transit_days}
                                onChange={(val) =>
                                    handleChange(val, "number_of_transit_days")
                                }
                            />

                            <RadioButton
                                label="Restrict by the carrier's in transit days metric"
                                checked={
                                    state.ground_transit_time_restriction === 1
                                }
                                onChange={(checked) =>
                                    handleChange(
                                        1,
                                        "ground_transit_time_restriction"
                                    )
                                }
                            />
                            <RadioButton
                                label="Restrict by the calendar days in transit"
                                checked={
                                    state.ground_transit_time_restriction === 2
                                }
                                onChange={(checked) =>
                                    handleChange(
                                        2,
                                        "ground_transit_time_restriction"
                                    )
                                }
                            />
                        </FormLayout>
                    </LegacyCard.Section>
                </Layout.AnnotatedSection>

                <Layout.AnnotatedSection title="Hazardous material settings">
                    <LegacyCard.Section>
                        <FormLayout>
                            <Checkbox
                                label="Only quote ground service for hazardous materials shipments"
                                checked={state.only_quote_ground_hazardous}
                                onChange={(checked) =>
                                    handleChange(
                                        checked,
                                        "only_quote_ground_hazardous"
                                    )
                                }
                            />

                            <TextField
                                label="Ground hazardous material fee"
                                helpText="Enter an amount, e.g 20. or Leave blank to disable."
                                value={state.ground_hazardous_material_fee}
                                onChange={(val) =>
                                    handleChange(
                                        val,
                                        "ground_hazardous_material_fee"
                                    )
                                }
                            />
                            <TextField
                                label="Air hazardous material fee"
                                helpText="Enter an amount, e.g 20. or Leave blank to disable."
                                value={state.air_hazardous_material_fee}
                                onChange={(val) =>
                                    handleChange(
                                        val,
                                        "air_hazardous_material_fee"
                                    )
                                }
                            />
                        </FormLayout>
                    </LegacyCard.Section>
                </Layout.AnnotatedSection>

                <Layout.AnnotatedSection title="Other settings">
                    <LegacyCard.Section>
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
                            <Checkbox
                                label="Adult signature required"
                                checked={state.adult_signature_required}
                                onChange={(checked) =>
                                    handleChange(
                                        checked,
                                        "adult_signature_required"
                                    )
                                }
                            />
                        </FormLayout>
                    </LegacyCard.Section>
                </Layout.AnnotatedSection>

                <Layout.AnnotatedSection title="Negotiated rates">
                    <LegacyCard.Section>
                        <FormLayout>
                            <RadioButton
                                label="Show negotiated rates."
                                checked={state.negotiated_rates === 1}
                                onChange={(val) =>
                                    handleChange(1, "negotiated_rates")
                                }
                            />
                            <RadioButton
                                label=" Don't show negotiated rates."
                                checked={state.negotiated_rates === 2}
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
