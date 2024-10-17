import { useCallback, useEffect } from "react";
import { InlineStack, Checkbox, TextField, BlockStack } from "@shopify/polaris";
import { markups } from "../../../../components/installed_providers/FedexCHR/QuoteSettings";

const helpText = "Markup (e.g Currency 1.00 or percentage 5%)",
    placeholder = "Markup";

const Service = ({
    services,
    service_type,
    selectAll,
    state,
    setQuoteSettingsState,
    selectAllText,
    showTitle,
}) => {
    useEffect(() => {
        setQuoteSettingsState((prevState) => {
            const servicesInitialState = {},
                type = service_type.toLowerCase();

            for (let s of services) {
                servicesInitialState[s.index] = false;
            }

            if (prevState.services) {
                return {
                    ...prevState,
                    services: {
                        ...prevState?.services,
                        [type]: {
                            ...servicesInitialState,
                            ...prevState?.services?.[type],
                        },
                    },
                    markups: {
                        ...markups,
                        ...prevState?.markups,
                    },
                };
            }

            return {
                ...prevState,
                services: {
                    [type]: servicesInitialState,
                },
                markups,
            };
        });
    }, [service_type, services, setQuoteSettingsState]);

    const handleStateChange = useCallback(
        (name, val, markup = false) => {
            const type = service_type.toLowerCase();

            if (markup) {
                setQuoteSettingsState((prevState) => ({
                    ...prevState,
                    markups: {
                        ...prevState?.markups,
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
        return services.map(({ label, index, markup }) => (
            <InlineStack key={label} gap={200}>
                <InlineStack fill>
                    <TextField
                        label={label}
                        helpText={helpText}
                        placeholder={placeholder}
                        value={(state.markups && state?.markups[markup]) || ""}
                        onChange={(value) =>
                            handleStateChange(markup, value, true)
                        }
                    />
                </InlineStack>
                <InlineStack>
                <Checkbox
                    checked={
                        (state.services &&
                            state?.services?.[service_type.toLowerCase()][
                                index
                            ]) ||
                        false
                    }
                    onChange={(checked) =>
                        handleStateChange(index, checked, false)
                    }
                />
                </InlineStack>
            </InlineStack>
        ));
    }, [
        handleStateChange,
        service_type,
        services,
        state.services,
        state.markups,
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
                            ...prevState?.services?.[
                                service_type.toLowerCase()
                            ],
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
                {showTitle && (
                    <InlineStack gap={200}>
                        <p>
                            <b>{service_type} services</b>
                        </p>
                    </InlineStack>
                )}

                <InlineStack gap={200}>
                    <InlineStack>
                        <label className="Polaris-Label__Text">
                            {selectAllText}
                        </label>
                    </InlineStack>
                    <InlineStack>
                        <Checkbox
                            className="ms-5"
                            checked={state[selectAll]}
                            onChange={(checked) => {
                                selectAllServices(checked);
                            }}
                        />
                    </InlineStack>
                </InlineStack>

                {servicesMarkup()}
            </BlockStack>
        </>
    );
};

export default Service;
