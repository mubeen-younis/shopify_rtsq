import { useCallback, useEffect } from "react";
import { InlineStack, Checkbox, TextField, BlockStack } from "@shopify/polaris";
import { markups } from "../QuoteSettings";
import { labels_as } from "../QuoteSettings";

const helpText = "Markup (e.g Currency 1.00 or percentage 5%)",
    placeholder = "Markup",
    labelsAsHelpText =
        "Service name displays by default. Enter an alternative if you prefer something different",
    styleForLabelsAsField = { maxWidth: "290px" };

const Service = ({
    services,
    service_type,
    selectAll,
    state,
    setQuoteSettingsState,
}) => {
    useEffect(() => {
        setQuoteSettingsState((prevState) => {
            const servicesInitialState = {},
                type = service_type.toLowerCase();

            for (let s of services) {
                servicesInitialState[s.index] = false;
            }

            if (prevState?.services) {
                return {
                    ...prevState,
                    services: {
                        ...prevState?.services,
                        [type]: {
                            ...servicesInitialState,
                            ...prevState?.services[type],
                        },
                    },
                    markups: {
                        ...markups,
                        ...prevState?.markups,
                    },
                    labels_as: {
                        ...labels_as,
                        ...prevState?.labels_as,
                    },
                };
            }

            return {
                ...prevState,
                services: {
                    [type]: servicesInitialState,
                },
                markups,
                labels_as,
            };
        });
    }, [service_type, services, setQuoteSettingsState]);

    const handleStateChange = useCallback(
        (name, val, markup = false, labels_as = false) => {
            const type = service_type.toLowerCase();

            if (markup) {
                setQuoteSettingsState((prevState) => ({
                    ...prevState,
                    markups: {
                        ...prevState?.markups,
                        [name]: val,
                    },
                }));
            } else if (labels_as) {
                setQuoteSettingsState((prevState) => ({
                    ...prevState,
                    labels_as: {
                        ...prevState?.labels_as,
                        [name]: val,
                    },
                }));
            } else {
                const allChecks = services
                    .filter((s) => s.index !== name)
                    .map((s) => s.index)
                    .every((s) => state?.services[type][s]);

                allChecks && val
                    ? setQuoteSettingsState((prevState) => ({
                          ...prevState,
                          [selectAll]: true,
                      }))
                    : setQuoteSettingsState((prevState) => ({
                          ...prevState,
                          [selectAll]: false,
                      }));

                setQuoteSettingsState((prevState) => ({
                    ...prevState,
                    services: {
                        ...prevState?.services,
                        [type]: {
                            ...prevState?.services[type],
                            [name]: val,
                        },
                    },
                }));
            }
        },
        [selectAll, service_type, services, setQuoteSettingsState, state]
    );

    const servicesMarkup = useCallback(() => {
        return services.map(
            ({ label, index, markup, labels_as, have_one_service }) => (
                <>
                    <InlineStack key={label} gap={200}>
                        <InlineStack>
                            <div style={styleForLabelsAsField}>
                                <TextField
                                    label={label}
                                    helpText={labelsAsHelpText}
                                    placeholder="Label as"
                                    value={
                                        (state?.labels_as &&
                                            state?.labels_as[labels_as]) ||
                                        ""
                                    }
                                    onChange={(value) =>
                                        handleStateChange(
                                            labels_as,
                                            value,
                                            false,
                                            true
                                        )
                                    }
                                />
                            </div>
                        </InlineStack>
                        <InlineStack blockAlign="start">
                            <Checkbox
                                checked={
                                    (state.services &&
                                        state?.services[
                                            service_type.toLowerCase()
                                        ][index]) ||
                                    false
                                }
                                onChange={(checked) =>
                                    handleStateChange(index, checked, false)
                                }
                            />
                        </InlineStack>
                    </InlineStack>
                    {/* Added this for label as field for FedEx Small */}
                    <InlineStack>
                        <InlineStack>
                            <div
                                style={styleForLabelsAsField}
                                // className="add-space-above-field me-5"
                            >
                                <TextField
                                    helpText={helpText}
                                    placeholder={placeholder}
                                    maxLength={5}
                                    value={
                                        (state.markups &&
                                            state?.markups[markup]) ||
                                        ""
                                    }
                                    onChange={(value) =>
                                        handleStateChange(markup, value, true)
                                    }
                                />
                            </div>
                        </InlineStack>
                    </InlineStack>
                </>
            )
        );
    }, [
        handleStateChange,
        service_type,
        services,
        state.markups,
        state?.labels_as,
        state.services,
    ]);

    const selectAllServices = useCallback(
        (checked) => {
            setQuoteSettingsState((prevState) => ({
                ...prevState,
                [selectAll]: checked,
            }));

            services.map((service) =>
                setQuoteSettingsState((prevState) => ({
                    ...prevState,
                    services: {
                        ...prevState?.services,
                        [service_type.toLowerCase()]: {
                            ...prevState?.services[service_type.toLowerCase()],
                            [service.index]: checked,
                        },
                    },
                }))
            );
        },
        [selectAll, service_type, services, setQuoteSettingsState]
    );

    return (
        <>
            <BlockStack gap={200}>
                <InlineStack align="center">
                    <p>{service_type} services</p>
                </InlineStack>

                <InlineStack>
                    {/* <InlineStack> */}
                    <label className="Polaris-Label__Text">Select all</label>
                    {/* </InlineStack> */}
                    {/* <InlineStack> */}
                    <Checkbox
                        checked={state[selectAll]}
                        onChange={(checked) => {
                            selectAllServices(checked);
                        }}
                    />
                    {/* </InlineStack> */}
                </InlineStack>

                {servicesMarkup()}
            </BlockStack>
        </>
    );
};

export default Service;
