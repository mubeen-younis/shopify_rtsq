import {
    LegacyCard,
    Checkbox,
    FormLayout,
    Layout,
    LegacyStack,
    TextField,
} from "@shopify/polaris";
import React, { useCallback } from "react";
import { nonNegaiveValue } from "../utils/helper";

const CutOffTime = ({ state, handleChange, setQuoteSettingsState }) => {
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
                        disabled={state?.delivery_estimate_options === 1}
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
        <Layout.AnnotatedSection title="Cut off time & ship date offset">
            <LegacyCard.Section>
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
                        disabled={state?.delivery_estimate_options === 1}
                    />
                </FormLayout>
                <br />
                <FormLayout>
                    <TextField
                        label="Fulfillment offset days"
                        type="number"
                        helpText="The number of days the ship date needs to be moved to allow for the processing of
							the order."
                        placeholder="Fulfillment offset days, e.g. 2"
                        value={state?.fulfillment_offset_days}
                        min={1}
                        max={8}
                        onChange={(val) => {
                            if (nonNegaiveValue(val))
                                handleChange(val, "fulfillment_offset_days");
                        }}
                        disabled={state?.delivery_estimate_options === 1}
                    />

                    <LegacyStack vertical>
                        <LegacyStack.Item>
                            <label className="Polaris-Label__Text">
                                What days do you ship orders?
                            </label>
                        </LegacyStack.Item>
                        <LegacyStack.Item>
                            <LegacyStack>
                                <Checkbox
                                    label="Select all"
                                    checked={state.all_week_days_select}
                                    disabled={
                                        state.delivery_estimate_options === 1
                                    }
                                    onChange={(checked) =>
                                        selectAllWeekDays(checked)
                                    }
                                />
                                {weekDaysMarkup()}
                            </LegacyStack>
                        </LegacyStack.Item>
                    </LegacyStack>
                </FormLayout>
            </LegacyCard.Section>
        </Layout.AnnotatedSection>
    );
};

export default CutOffTime;
