import { memo, useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
    Card,
    Checkbox,
    FormLayout,
    Layout,
    RadioButton,
    Stack,
    TextContainer,
    TextField,
} from "@shopify/polaris";
import AnimateHeight from "react-animate-height";
import DomesticServices from "./Services/DomesticServices";
import InternationalServices from "./Services/InternationalServices";
import OneRateServices from "./Services/OneRateServices";
import { nonNegaiveValue, percentageValue } from "../../../utils/helper";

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

const initialSettings = {
    services: {
        domestic: {},
        one_rate: {},
        international: {},
    },
    markups,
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

    const weekDaysMarkup = useCallback(
        () =>
            ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map(
                (day, i) => (
                    <Checkbox
                        label={day}
                        checked={
                            (state.week_days &&
                                state?.week_days.includes(i + 1)) ||
                            false
                        }
                        onChange={(checked) => {
                            const wd = state?.week_days;
                            const dayIndex = wd.indexOf(i + 1);

                            if (dayIndex < 0 && checked) {
                                wd.push(i + 1);
                            }

                            if (dayIndex >= 0 && !checked) {
                                wd.splice(dayIndex, 1);
                            }

                            setQuoteSettingsState((prevState) => ({
                                ...prevState,
                                week_days: wd.sort(),
                                all_week_days_select:
                                    wd?.length === 5 ? true : false,
                            }));
                        }}
                    />
                )
            ),
        [setQuoteSettingsState, state.week_days]
    );

    const selectAllWeekDays = useCallback(
        (checked) => {
            handleChange(checked, "all_week_days_select");

            setQuoteSettingsState((prevState) => ({
                ...prevState,
                week_days: checked ? [1, 2, 3, 4, 5] : [],
            }));
        },
        [handleChange, setQuoteSettingsState]
    );

    return (
        loadState && (
            <>
                <Card.Section>
                    <FormLayout>
                        <Stack vertical>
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
                        </Stack>

                        <Stack distribution="equalSpacing">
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
                        </Stack>
                    </FormLayout>
                </Card.Section>

                <Layout.AnnotatedSection title=" International service descriptions">
                    <Card.Section>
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
                    </Card.Section>
                </Layout.AnnotatedSection>

                <Layout.AnnotatedSection title="Delivery estimate options">
                    <Card.Section>
                        <FormLayout>
                            <RadioButton
                                label="Don't display delivery estimates"
                                name="delivery_estimate_options"
                                id={1}
                                checked={state?.delivery_estimate_options === 1}
                                onChange={(checked, val) => {
                                    handleChange(
                                        val,
                                        "delivery_estimate_options"
                                    );
                                    handleChange("", "order_cut_off_time");
                                    handleChange("", "fulfillment_offset_days");
                                }}
                            />
                        </FormLayout>

                        <FormLayout>
                            <RadioButton
                                label="Display estimated number of days"
                                name="delivery_estimate_options"
                                id={2}
                                checked={state?.delivery_estimate_options === 2}
                                onChange={(checked, val) =>
                                    handleChange(
                                        val,
                                        "delivery_estimate_options"
                                    )
                                }
                            />
                        </FormLayout>

                        <FormLayout>
                            <RadioButton
                                label="Display estimated delivery date"
                                name="delivery_estimate_options"
                                id={3}
                                checked={state?.delivery_estimate_options === 3}
                                onChange={(checked, val) =>
                                    handleChange(
                                        val,
                                        "delivery_estimate_options"
                                    )
                                }
                            />
                        </FormLayout>
                    </Card.Section>
                </Layout.AnnotatedSection>

                <Layout.AnnotatedSection title="Cut off time & ship date offset">
                    <Card.Section>
                        <FormLayout>
                            <TextField
                                label="Order cut off time"
                                type="time"
                                helpText="Enter the cut off time (e.g. 2:00) for orders. Orders placed after this time will
							be quoted as shipping the next business day."
                                value={state?.order_cut_off_time}
                                onChange={(val) =>
                                    handleChange(val, "order_cut_off_time")
                                }
                                disabled={
                                    state?.delivery_estimate_options === 1 ||
                                    false
                                }
                            />
                        </FormLayout>
                        <br />
                        <FormLayout>
                            <TextField
                                label="Fulfillment offset days"
                                type="text"
                                helpText="The number of days the ship date needs to be moved to allow for the processing of
							the order."
                                placeholder="Fulfillment offset days, e.g. 2"
                                value={state?.fulfillment_offset_days}
                                min={1}
                                max={8}
                                onChange={(val) => {
                                    if (nonNegaiveValue(val))
                                        handleChange(
                                            val,
                                            "fulfillment_offset_days"
                                        );
                                }}
                                disabled={
                                    state?.delivery_estimate_options === 1 ||
                                    false
                                }
                            />

                            <Stack vertical>
                                <Stack.Item>
                                    <label className="Polaris-Label__Text">
                                        What days do you ship orders?
                                    </label>
                                </Stack.Item>
                                <Stack.Item>
                                    <Stack>
                                        <Checkbox
                                            label="Select all"
                                            checked={state.all_week_days_select}
                                            onChange={(checked) =>
                                                selectAllWeekDays(checked)
                                            }
                                        />
                                        {weekDaysMarkup()}
                                    </Stack>
                                </Stack.Item>
                            </Stack>
                        </FormLayout>
                    </Card.Section>
                </Layout.AnnotatedSection>

                <Layout.AnnotatedSection title="Ground transit time restrictions">
                    <Card.Section>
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
                    </Card.Section>
                </Layout.AnnotatedSection>

                <Layout.AnnotatedSection title="Hazardous material settings">
                    <Card.Section>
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
                    </Card.Section>
                </Layout.AnnotatedSection>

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
                    </Card.Section>
                </Layout.AnnotatedSection>

                <Layout.AnnotatedSection title="Negotiated rates">
                    <Card.Section>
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
                    </Card.Section>
                </Layout.AnnotatedSection>
            </>
        )
    );
}
export default memo(Settings);
