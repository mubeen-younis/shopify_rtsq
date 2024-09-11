import { useCallback, useEffect } from "react";
import { InlineStack, Checkbox, BlockStack, Grid, Card, InlineGrid } from "@shopify/polaris";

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

            for (let s of services) servicesInitialState[s.index] = false;

            if (prevState.services) {
                return {
                    ...prevState,
                    services: {
                        ...prevState?.services,
                        [type]: {
                            ...servicesInitialState,
                            ...prevState?.services[type],
                        },
                    },
                };
            }
            return {
                ...prevState,
                services: {
                    [type]: servicesInitialState,
                },
            };
        });
    }, [service_type, services, setQuoteSettingsState]);

    const handleStateChange = useCallback(
        (name, val) => {
            const type = service_type.toLowerCase();

            const allChecks = services
                .filter((srvc) => srvc.index !== name)
                .map((s) => state?.services?.[type]?.[s.index])
                .every((s) => s);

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
        },
        [selectAll, service_type, services, setQuoteSettingsState, state]
    );

    const servicesMarkup = useCallback(() => {
        return services.map(({ label, index }) => (


            <InlineStack key={label} gap="400">
                <InlineStack>{label}</InlineStack>
                <InlineStack>
                <Checkbox
                    checked={
                        state?.services?.[service_type.toLowerCase()]?.[
                            index
                        ] || false
                    }
                    onChange={(checked) => handleStateChange(index, checked)}
                />
                </InlineStack>
            </InlineStack>


        ));
    }, [handleStateChange, service_type, services, state.services]);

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
            <BlockStack>
                <InlineStack align="center">
                    <p>{service_type} services</p>
                </InlineStack>

                <InlineStack gap="400">
                    <InlineStack>
                        <label className="Polaris-Label__Text">
                            Select all
                        </label>
                    </InlineStack>
                    <Checkbox
                        checked={state[selectAll]}
                        onChange={(checked) => {
                            selectAllServices(checked);
                        }}
                    />
                </InlineStack>

                {servicesMarkup()}
            </BlockStack>
        </>
    );
};

export default Service;
