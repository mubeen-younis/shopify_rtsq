import { memo, useCallback, useEffect } from "react";
import {
    Layout,
    FormLayout,
    TextField,
    Checkbox,
    RadioButton,
    Card,
    Stack,
    Select,
} from "@shopify/polaris";
import LiftGate from "./../../../components/LiftGate";
import { nonNegaiveValue } from "../../../utils/helper";

const polarisSettings = {
    delivery_estimate_options: 1,
    order_cut_off_time: "",
    all_week_days_select: true,
    week_days: [1, 2, 3, 4, 5],
    inside_delivery_as_option: false,
};

function Settings({ state, setQuoteSettingsState, handleChange, id }) {
    useEffect(() => {
        setQuoteSettingsState((prevState) => ({
            ...polarisSettings,
            ...prevState,
        }));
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
                        disabled={state.delivery_estimate_options === 1}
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
        [
            setQuoteSettingsState,
            state.week_days,
            state.delivery_estimate_options,
        ]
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
        <>
            <Layout.AnnotatedSection title="Delivery estimate options">
                <Card.Section>
                    <FormLayout>
                        <RadioButton
                            label="Don't display delivery estimates"
                            name="delivery_estimate_options"
                            id={1}
                            checked={state.delivery_estimate_options === 1}
                            onChange={(checked, val) =>
                                handleChange(val, "delivery_estimate_options")
                            }
                        />
                    </FormLayout>

                    <FormLayout>
                        <RadioButton
                            label="Display estimated number of days"
                            name="delivery_estimate_options"
                            id={2}
                            checked={state.delivery_estimate_options === 2}
                            onChange={(checked, val) =>
                                handleChange(val, "delivery_estimate_options")
                            }
                        />
                    </FormLayout>

                    <FormLayout>
                        <RadioButton
                            label="Display estimated delivery date"
                            name="delivery_estimate_options"
                            id={3}
                            checked={state.delivery_estimate_options === 3}
                            onChange={(checked, val) =>
                                handleChange(val, "delivery_estimate_options")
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
                            value={state.order_cut_off_time}
                            disabled={state.delivery_estimate_options === 1}
                            onChange={(val) =>
                                handleChange(val, "order_cut_off_time")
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
                            placeholder="Fulfillment Offset days e.g. 2"
                            value={state.fulfillment_offset_days}
                            min={1}
                            max={8}
                            disabled={state.delivery_estimate_options === 1}
                            onChange={(val) => {
                                if (nonNegaiveValue(val))
                                    handleChange(
                                        val,
                                        "fulfillment_offset_days"
                                    );
                            }}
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
                                        disabled={
                                            state.delivery_estimate_options ===
                                            1
                                        }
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
                <Card.Section>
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
                </Card.Section>
                <Card.Section>
                    <FormLayout>
                        <TextField
                            label="Handling fee / markup"
                            type="text"
                            maxLength={5}
                            // pattern='[0-9+.?(0-9){2}?]+%?$'
                            helpText="Amount excluding tax. Enter an amount e.g 3.75, or a percentage, e.g, 5%.
									Leave blank to disable."
                            value={quoteSettingsState.handling_fee}
                            onChange={(e) => {
                                let re = /^-?\d*\.?\d{0,6}$/;
                                var isValid = e.match(re) !== null;
                                if (isValid || e[e.length - 1] === "%")
                                    handleStateChange(e, "handling_fee");
                            }}
                        />
                    </FormLayout>
                </Card.Section>
            </Layout.AnnotatedSection>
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
                <Card.Section>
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
                </Card.Section>
            </Layout.AnnotatedSection>
        </>
    );
}

export default memo(Settings);
