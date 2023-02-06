import { useCallback, useEffect } from "react";
import { Stack, Checkbox, TextField } from "@shopify/polaris";
import { markups } from "../../../../components/installed_providers/UpsSmall/QuoteSettings";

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
    }, [service_type, services]);

    const handleStateChange = useCallback(
        (name, val, markup = false) => {
            const type = service_type.toLowerCase();

            if (markup) {
                const valueRegex = /(^[1-9]{1,3})+(\.[0-9]{1,2})*%?$/;
                console.log(type, valueRegex.test(val));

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
            <Stack key={label}>
                <Stack.Item fill>
                    <TextField
                        label={label}
                        helpText={helpText}
                        placeholder={placeholder}
                        value={(state.markups && state?.markups[markup]) || ""}
                        onChange={(value) =>
                            handleStateChange(markup, value, true)
                        }
                    />
                </Stack.Item>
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
            </Stack>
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

    const getServicesTitle = useCallback(() => {
        let title =
            service_type === "Domestic" ? "Canada Domestic" : service_type;
        title = title + " Services";

        return title;
    }, [service_type]);

    return (
        <>
            <Stack vertical>
                {showTitle && (
                    <Stack distribution="center">
                        <p>{getServicesTitle()}</p>
                    </Stack>
                )}

                <Stack>
                    <Stack.Item fill>
                        <label className="Polaris-Label__Text">
                            {selectAllText}
                        </label>
                    </Stack.Item>
                    <Checkbox
                        checked={state[selectAll]}
                        onChange={(checked) => {
                            selectAllServices(checked);
                        }}
                    />
                </Stack>

                {servicesMarkup()}
            </Stack>
        </>
    );
};

export default Service;
