import { useCallback, useEffect } from "react";
import { Stack, Checkbox, BlockStack, InlineStack } from "@shopify/polaris";

const services = [
    { label: "" },
    { label: "" },
    { label: "" },
    { label: "" },
    { label: "" },
    { label: "Fedex Express Saver", index: "FEDEX_EXPRESS_SAVER" },
    { label: "Fedex 2 Day", index: "FEDEX_2_DAY" },
    { label: "Fedex 2 Day AM", index: "FEDEX_2_DAY_AM" },
    { label: "Fedex Standard Overnight", index: "STANDARD_OVERNIGHT" },
    { label: "Fedex Priority Overnight", index: "PRIORITY_OVERNIGHT" },
    { label: "Fedex First Overnight", index: "FIRST_OVERNIGHT" },
    { label: "" },
];

const OneRateServices = ({ state, setQuoteSettingsState, selectAll }) => {
    useEffect(() => {
        setQuoteSettingsState((prevState) => {
            const initialState = {};
            for (let s of services)
                if (s.label.length) initialState[s.index] = false;

            if (prevState.services) {
                return {
                    ...prevState,
                    services: {
                        ...prevState?.services,
                        one_rate: {
                            ...initialState,
                            ...prevState?.services.one_rate,
                        },
                    },
                };
            }

            return {
                ...prevState,
                services: {
                    one_rate: initialState,
                },
            };
        });
    }, [setQuoteSettingsState]);

    const handleStateChange = useCallback(
        (name, val) => {
            const allChecks = services
                .filter((s) => s.index !== name && s.label.length)
                .map((s) => s.index)
                .every((s) => state?.services?.one_rate[s]);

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
                    one_rate: {
                        ...prevState?.services.one_rate,
                        [name]: val,
                    },
                },
            }));
        },
        [selectAll, setQuoteSettingsState, state]
    );

    const serviceMarkup = useCallback(() => {
        return services.map(({ label, index }) => {
            return label.length ? (
                <div
                    style={{ height: "172.5px", textAlign: "center" }}
                    key={label}
                >
                    <Checkbox
                        checked={
                            (state.services &&
                                state?.services?.one_rate[index]) ||
                            false
                        }
                        onChange={(checked) =>
                            handleStateChange(index, checked)
                        }
                    />
                </div>
            ) : // <div style={{ height: "203.5px" }} key={label}></div>
            null;
        });
    }, [handleStateChange, state]);

    const selectAllServices = useCallback(
        (checked) => {
            setQuoteSettingsState((prevState) => ({
                ...prevState,
                [selectAll]: checked,
            }));

            services
                .filter((s) => s.label.length)
                .map((service) =>
                    setQuoteSettingsState((prevState) => ({
                        ...prevState,
                        services: {
                            ...prevState.services,
                            one_rate: {
                                ...prevState?.services?.one_rate,
                                [service.index]: checked,
                            },
                        },
                    }))
                );
        },
        [selectAll, setQuoteSettingsState]
    );

    return (
        <>
            <BlockStack>
                <InlineStack distribution="center">
                    <p>One rate</p>
                </InlineStack>

                <InlineStack>
                    <InlineStack>
                        <label className="Polaris-Label__Text"></label>
                    </InlineStack>
                    <Checkbox
                        checked={state[selectAll]}
                        onChange={(checked) => {
                            selectAllServices(checked);
                        }}
                    />
                </InlineStack>

                <div style={{ height: "876px" }}></div>

                {serviceMarkup()}
            </BlockStack>
        </>
    );
};

export default OneRateServices;
