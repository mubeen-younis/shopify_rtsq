import {
    Layout,
    LegacyCard,
    FormLayout,
    Checkbox,
    Select,
    TextField,
} from "@shopify/polaris";
import { useCallback, useEffect, useState } from "react";
import descriptions from "../../../Constants/descriptions";

const initialState = {
    standard_enabled: false,
    guaranteed_enabled: false,
    label_as_standard: false,
    label_as_guaranteed: false,
};

const DESCRIPTIONS = {
    rating_method1: "Displays a least expensive option.",
    rating_method2: "Displays a least expensive option of each service level.",
    rating_method3:
        "Displays a list of a specified number of least expensive options.",
    rating_method4:
        "Displays a list of a specified number of least expensive options for each service level.",
    rating_method5:
        "Displays a single rate based on an average of a specified number of least expensive options.",
    rating_method6:
        "Displays a single rate based on an average of a specified number of least expensive options for each service level.",
};

const options = [
    { label: "Cheapest", value: "1" },
    { label: "Cheapest of each enabled service level", value: "2" },
    { label: "Cheapest Options", value: "3" },
    { label: "Cheapest Options of each enabled service level", value: "4" },
    { label: "Average Rate", value: "5" },
    { label: "Average Rate of each enabled service level", value: "6" },
];

const ServicesLevel = ({
    handleStateChange,
    state,
    setQuoteSettingsState,
    quoteSettingsState,
}) => {
    const [ratingText, setRatingText] = useState(DESCRIPTIONS.rating_method1);

    useEffect(() => {
        setQuoteSettingsState((prevState) => ({
            ...initialState,
            ...prevState,
            rating_method: quoteSettingsState.rating_method ?? "1",
        }));
    }, [quoteSettingsState.rating_method, setQuoteSettingsState]);

    const isRatingMethodMatched = useCallback(
        (methods) => methods.includes(quoteSettingsState.rating_method),
        [quoteSettingsState.rating_method]
    );

    return (
        <>
            <Layout.AnnotatedSection title="LTL Freight Service Levels">
                <LegacyCard.Section>
                    <FormLayout>
                        <Checkbox
                            label="Standard"
                            checked={state.standard_enabled || false}
                            onChange={(check) =>
                                handleStateChange(check, "standard_enabled")
                            }
                        />
                    </FormLayout>

                    <FormLayout>
                        <Checkbox
                            label="Guaranteed"
                            checked={state.guaranteed_enabled || false}
                            onChange={(check) =>
                                handleStateChange(check, "guaranteed_enabled")
                            }
                        />
                    </FormLayout>
                </LegacyCard.Section>
            </Layout.AnnotatedSection>

            <Layout.AnnotatedSection
                title="General"
                description={
                    <>
                        <p>
                            <b>Rating method</b> - {ratingText}
                        </p>

                        {isRatingMethodMatched(["3", "4", "5", "6"]) && (
                            <p>
                                <b>Number of options</b> -{" "}
                                {descriptions.number_of_options}
                            </p>
                        )}

                        {isRatingMethodMatched(["1", "2", "5", "6"]) && (
                            <p>
                                <b>Label as</b> - {descriptions.label_as}
                            </p>
                        )}

                        {/* {isRatingMethodMatched(['1', '3', '4']) && (
							<p>
								<b>Show Delivery Estimate</b> -{' '}
								{descriptions.show_delivery_estimate}
							</p>
						)} */}
                    </>
                }
            >
                <LegacyCard.Section>
                    <FormLayout>
                        <Select
                            label="Rating method"
                            options={options}
                            value={quoteSettingsState.rating_method}
                            onChange={(option) => {
                                handleStateChange(option, "rating_method");
                                setRatingText(
                                    DESCRIPTIONS["rating_method" + option]
                                );
                            }}
                            helpText={ratingText}
                        />

                        {isRatingMethodMatched(["3", "4", "5", "6"]) && (
                            <Select
                                label="Number of options"
                                helpText={
                                    quoteSettingsState.rating_method > 4
                                        ? "Number of options to include in the calculation of the average."
                                        : "Number of options to display in the shopping cart."
                                }
                                options={[
                                    ...Array.from({ length: 10 }, (_, i) =>
                                        (i + 1).toString()
                                    ),
                                    "20",
                                ]}
                                value={quoteSettingsState.number_of_options}
                                onChange={(option) =>
                                    handleStateChange(
                                        option,
                                        "number_of_options"
                                    )
                                }
                            />
                        )}

                        {isRatingMethodMatched(["1", "5"]) && (
                            <TextField
                                label="Label as"
                                helpText='What the user sees during checkout, e.g. "Freight". Leave blank to display
								the carrier name.'
                                value={quoteSettingsState.label_as}
                                onChange={(e) =>
                                    handleStateChange(e, "label_as")
                                }
                            />
                        )}

                        {/* {isRatingMethodMatched(['1', '3', '4']) && (
							<Checkbox
								label='Show delivery estimates with shipping services.'
								checked={quoteSettingsState.show_delivery_estimate}
								onChange={e =>
									handleStateChange(e, 'show_delivery_estimate')
								}
							/>
						)} */}

                        {isRatingMethodMatched(["2", "6"]) && (
                            <>
                                <TextField
                                    label="Standard"
                                    helpText='What the user sees during checkout, e.g. "Freight". If left blank will
												default to "Freight Standard".'
                                    value={
                                        quoteSettingsState.label_as_standard ||
                                        ""
                                    }
                                    onChange={(e) =>
                                        handleStateChange(
                                            e,
                                            "label_as_standard"
                                        )
                                    }
                                />
                                <br />
                                <TextField
                                    label="Guaranteed"
                                    helpText='What the user sees during checkout, e.g. "Freight". If left blank will
											default to "Freight Guaranteed".'
                                    value={
                                        quoteSettingsState.label_as_guaranteed ||
                                        ""
                                    }
                                    onChange={(e) =>
                                        handleStateChange(
                                            e,
                                            "label_as_guaranteed"
                                        )
                                    }
                                />
                            </>
                        )}
                    </FormLayout>
                </LegacyCard.Section>
            </Layout.AnnotatedSection>
        </>
    );
};

export default ServicesLevel;
