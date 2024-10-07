import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AnimateHeight from "react-animate-height";
import "./pages.css";
import {
    Button,
    Checkbox,
    Page,
    RadioButton,
    InlineStack,
    Card,
} from "@shopify/polaris";
import { dispatchAlert } from "../../Actions/Locations";
import { getRADSettings, saveRADSettings } from "../../Actions/RAD";
import PageSkeleton from "../../components/PageSkeleton";
import lodash from "lodash";
import { isObjectAndNotEmpty } from "../../utils/helper";
import AppBridgeLoaderComponent from "../../utils/AppBridgeLoaderComponent";
import AppBridgeSaveBarComponent from "../../utils/AppBridgeSaveBarComponent";

const initialState = {
    always_include_residential_pickup: false,
    always_quote_residential_delivery: false,
    residential_delivery_auto_detect: false,
    return_rates_if_post_office_address: false,
    unconfirmed_address_type: null,
};

const RAD = () => {
    const initialRadSettingsRef = useRef(initialState);
    const [settingsState, setSettingsState] = useState(initialState);
    const { shopOrigin, radSettings, alertMessageType } = useSelector(
        (state) => state.app
    );
    const dispatch = useDispatch();

    useEffect(() => {
        if (!radSettings) {
            dispatch(getRADSettings(shopOrigin));
        }

        if (radSettings && isObjectAndNotEmpty(radSettings)) {
            setSettingsState(radSettings);
            initialRadSettingsRef.current = radSettings;
        }
    }, [dispatch, radSettings, shopOrigin]);

    // Disable button if current settingsState is equal to initialState
    const isButtonDisabled = lodash.isEqual(
        initialRadSettingsRef.current,
        settingsState
    );

    const handleChange = useCallback((val, name) => {
        setSettingsState((prevState) => ({
            ...prevState,
            [name]: val,
        }));
    }, []);

    const handleSubmit = useCallback(() => {
        if (
            settingsState.residential_delivery_auto_detect &&
            (!settingsState.unconfirmed_address_type ||
                settingsState.unconfirmed_address_type === null)
        ) {
            dispatch(
                dispatchAlert(true, "Please select address type.", "error")
            );

            setTimeout(() => {
                dispatch(
                    dispatchAlert(false, "Please select address type.", "error")
                );
            }, 2000);
            return;
        }

        dispatch(saveRADSettings(shopOrigin, settingsState));
    }, [dispatch, settingsState, shopOrigin]);

    // const handleDiscard = () => {
    //     setSettingsState(initialRadSettingsRef.current);
    // };

    return radSettings ? (
        <Page title="Address Type Settings">
            {/* <SaveBar open={!isButtonDisabled} id="my-save-bar">
                <button
                    variant="primary"
                    onClick={handleSubmit}
                    loading={alertMessageType === "loading" ? "" : false}
                ></button>
                <button onClick={handleDiscard}></button>
            </SaveBar> */}
            <AppBridgeSaveBarComponent
                handleSubmit={handleSubmit}
                initialFormState={initialRadSettingsRef.current}
                setFormState={setSettingsState}
                id="rad-save-bar"
                loading={alertMessageType === "loading" ? "" : false}
                open={!isButtonDisabled}
            />
            <Card>
                <br />
                <Checkbox
                    label="Always quote residential delivery"
                    checked={settingsState.always_quote_residential_delivery}
                    onChange={(e) => {
                        handleChange(e, "always_quote_residential_delivery");
                        handleChange(false, "residential_delivery_auto_detect");
                        handleChange(null, "unconfirmed_address_type");
                    }}
                />{" "}
                <br />
                <Checkbox
                    label="Do not return rate if the shipping address appears to be a post office box"
                    checked={settingsState.return_rates_if_post_office_address}
                    onChange={(e) => {
                        handleChange(e, "return_rates_if_post_office_address");
                    }}
                />
                <br />
                <Checkbox
                    label="Automatically detect residential addresses"
                    checked={settingsState.residential_delivery_auto_detect}
                    onChange={(e) => {
                        handleChange(e, "residential_delivery_auto_detect");
                        handleChange(
                            false,
                            "always_quote_residential_delivery"
                        );
                        if (e === false)
                            handleChange(null, "unconfirmed_address_type");
                        else handleChange(1, "unconfirmed_address_type");
                    }}
                />
                <AnimateHeight
                    height={
                        settingsState.residential_delivery_auto_detect
                            ? "auto"
                            : 0
                    }
                >
                    <div className="rad_div">
                        <InlineStack distribution="">
                            <InlineStack distribution="equalSpacing">
                                <InlineStack>
                                    <span>
                                        Default unconfirmed address types to:
                                    </span>
                                </InlineStack>

                                <div className="rad_sub_div">
                                    <InlineStack gap={100}>
                                        <RadioButton
                                            label="Residential"
                                            checked={
                                                settingsState.unconfirmed_address_type ===
                                                1
                                            }
                                            onChange={() =>
                                                setSettingsState({
                                                    ...settingsState,
                                                    unconfirmed_address_type: 1,
                                                })
                                            }
                                        />
                                        <br />
                                        <RadioButton
                                            label="Commercial"
                                            checked={
                                                settingsState.unconfirmed_address_type ===
                                                2
                                            }
                                            onChange={() =>
                                                setSettingsState({
                                                    ...settingsState,
                                                    unconfirmed_address_type: 2,
                                                })
                                            }
                                        />
                                    </InlineStack>
                                </div>
                            </InlineStack>
                        </InlineStack>
                    </div>
                </AnimateHeight>
                <InlineStack align="end">
                    <Button
                        variant="primary"
                        onClick={handleSubmit}
                        loading={alertMessageType === "loading"}
                        disabled={isButtonDisabled}
                    >
                        Save Settings
                    </Button>
                </InlineStack>
            </Card>
        </Page>
    ) : (
        <PageSkeleton>
            <AppBridgeLoaderComponent />
        </PageSkeleton>
    );
};

export default RAD;
