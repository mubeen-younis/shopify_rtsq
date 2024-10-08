import { memo, useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Form, FormLayout, Modal, Spinner, Loading } from "@shopify/polaris";

import RatingMethod from "../components/RatingMethod";
import HandlingUnit from "../components/HandlingUnit";
import QuoteDetails from "../components/QuoteDetails";
import Discount from "../components/Discount";
import PageSkeleton from "./PageSkeleton";

import SLUGS, {
    HAZARDOUS_FEE_ERROR,
    HAZARDOUS_FEE_REGEX,
    MARKUP_ERROR,
    MARKUP_REGEX,
} from "../Constants/constants";
import DESCRIPTIONS from "../Constants/descriptions";
import STATES from "../Constants/states";
import { dispatchAlert, toggleModalDisplay } from "../Actions/Locations";
import { saveProviderQuoteSettings } from "../Actions/Providers";
import useLoadComponent from "../Hooks/useLoadComponent";
import ErrorManagement from "./ErrorManagement";
import ModalWrapper from "../utils/ModalComponent";

function Settings(props) {
    console.log("propsinquotesetting", props);
    const [quoteSettingsState, setQuoteSettingsState] = useState(
        STATES.quote_settings
    );
    const [ratingText, setRatingText] = useState(DESCRIPTIONS.rating_method1);
    const loadComponent = useLoadComponent();
    const dispatch = useDispatch();
    const { shopOrigin, installedProviders, quoteSettings, alertMessageType } =
        useSelector((state) => state.app);

    const toggleRatingText = useCallback((method) => {
        if (method === "1") setRatingText(DESCRIPTIONS.rating_method1);
        else if (method === "2") setRatingText(DESCRIPTIONS.rating_method2);
        else if (method === "3") setRatingText(DESCRIPTIONS.rating_method3);
    }, []);

    useEffect(() => {
        if (quoteSettings) {
            const settings = [SLUGS.FEDEX_SLUG].includes(props.slug)
                ? {
                      fedex_select_all:
                          (quoteSettings.fedex_freight_economy === true &&
                              quoteSettings.fedex_freight_priority === true) ||
                          false,
                  }
                : {};

            setQuoteSettingsState((prevState) => ({
                ...quoteSettings,
                ...settings,
            }));

            toggleRatingText(quoteSettings?.rating_method);
        }
    }, [dispatch, shopOrigin, quoteSettings, toggleRatingText, props.slug]);

    const handleStateChange = useCallback((val, name) => {
        setQuoteSettingsState((prevState) => ({
            ...prevState,
            [name]: val,
        }));
    }, []);

    const allServicesCheck = useCallback(() => {
        if (quoteSettingsState.services) {
            const services = Object.keys(quoteSettingsState?.services);
            let servicesCheck = [];

            for (const s of services)
                servicesCheck.push(
                    ...Object.values(quoteSettingsState?.services?.[s])
                );

            servicesCheck = servicesCheck.some((s) => s);

            if (!servicesCheck) {
                dispatch(
                    dispatchAlert(
                        true,
                        "Please select at least one service option.",
                        "error"
                    )
                );

                return false;
            }
        }

        return true;
    }, [dispatch, quoteSettingsState]);

    const fedexServicesCheck = useCallback(() => {
        if (
            props.slug === SLUGS.FEDEX_SLUG &&
            !quoteSettingsState.fedex_freight_economy &&
            !quoteSettingsState.fedex_freight_priority
        ) {
            dispatch(
                dispatchAlert(
                    true,
                    "Select at least one quote service option.",
                    "error"
                )
            );

            setTimeout(() => {
                dispatch(
                    dispatchAlert(
                        false,
                        "Select at least one quote service option.",
                        "error"
                    )
                );
            }, 2000);

            return false;
        }

        return true;
    }, [
        dispatch,
        props.slug,
        quoteSettingsState.fedex_freight_economy,
        quoteSettingsState.fedex_freight_priority,
    ]);

    const saveQuoteSettings = useCallback(async () => {
        const { uuid, route, q_uuid } = installedProviders.find(
            (ip) => ip.uuid === props.id
        );

        let errorMsg = "";
        let markupValues = Object.values(quoteSettingsState?.markups ?? {});

        if (markupValues.length) {
            markupValues = markupValues.filter((mv) => mv && mv !== "");

            for (const mv of markupValues) {
                if (!MARKUP_REGEX.test(mv)) {
                    errorMsg = MARKUP_ERROR;
                    break;
                }
            }
        }

        const hazardousFee = quoteSettingsState?.hazardous_material_fee ?? "";
        if (
            errorMsg === "" &&
            hazardousFee !== "" &&
            !HAZARDOUS_FEE_REGEX.test(hazardousFee)
        ) {
            errorMsg = HAZARDOUS_FEE_ERROR;
        }

        if (errorMsg !== "") {
            dispatch(dispatchAlert(true, errorMsg, "error"));

            setTimeout(() => {
                dispatch(dispatchAlert(false, errorMsg, "error"));
            }, 3000);

            return;
        }

        const settings = {
            ...STATES.quote_settings,
            ...quoteSettingsState,
            show_delivery_estimate:
                quoteSettingsState.rating_method === "3" &&
                props.slug !== SLUGS.TQL_SLUG
                    ? false
                    : quoteSettingsState.show_delivery_estimate,
            store_url: shopOrigin,
            installed_provider_id: uuid,
            q_uuid,
        };

        try {
            await dispatch(saveProviderQuoteSettings(settings, route)); // Assuming this action returns a promise
            dispatch(toggleModalDisplay(false, "")); // Close the modal upon successful save
        } catch (error) {
            dispatch(dispatchAlert(true, "Failed to Save.", "error"));
        }
    }, [
        dispatch,
        installedProviders,
        props.id,
        props.slug,
        quoteSettingsState,
        shopOrigin,
    ]);

    const handleSubmit = useCallback(() => {
        if (!allServicesCheck()) return;
        if (!fedexServicesCheck()) return;

        saveQuoteSettings();
    }, [allServicesCheck, fedexServicesCheck, saveQuoteSettings]);

    return (
        <ModalWrapper
            title="Quote Settings"
            primaryAction={{
                content: "Save",
                onAction: handleSubmit, // Handle the form submission
                loading: alertMessageType === "loading",
                primary: true,
            }}
            secondaryActions={[
                {
                    content: "Close",
                    onAction: () => {
                        dispatch(toggleModalDisplay(false, ""));
                    },
                },
            ]}
            large={true}
            type="QUOTE_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
        >
            <Modal.Section>
                {
                    quoteSettings ? (
                        <>
                            <Form onSubmit={handleSubmit} preventDefault={true}>
                                <FormLayout>
                                    <RatingMethod
                                        slug={props.slug}
                                        quoteSettingsState={quoteSettingsState}
                                        setQuoteSettingsState={
                                            setQuoteSettingsState
                                        }
                                        ratingText={ratingText}
                                        toggleRatingText={toggleRatingText}
                                        handleStateChange={handleStateChange}
                                    />

                                    {loadComponent(
                                        props.slug,
                                        quoteSettingsState,
                                        setQuoteSettingsState,
                                        handleStateChange,
                                        props.id
                                    )}

                                    <HandlingUnit
                                        quoteSettingsState={quoteSettingsState}
                                        handleStateChange={handleStateChange}
                                        slug={props.slug}
                                    />

                                    <Discount
                                        slug={props.slug}
                                        quoteSettingsState={quoteSettingsState}
                                        setQuoteSettingsState={
                                            setQuoteSettingsState
                                        }
                                    />

                                    <ErrorManagement
                                        quoteSettingsState={quoteSettingsState}
                                        setQuoteSettingsState={
                                            setQuoteSettingsState
                                        }
                                    />

                                    <QuoteDetails
                                        quoteSettingsState={quoteSettingsState}
                                        setQuoteSettingsState={
                                            setQuoteSettingsState
                                        }
                                    />

                                    {/* <div
                                    style={{
                                        textAlign: "right",
                                        marginTop: "25px",
                                    }}
                                >
                                    <Button
                                        variant="primary"
                                        size="large"
                                        loading={alertMessageType === "loading"}
                                        submit
                                    >
                                        Save
                                    </Button>
                                </div> */}
                                </FormLayout>
                            </Form>
                        </>
                    ) : (
                        <div className="spinner">
                            <Spinner />
                        </div>
                    )
                    // (
                    //     <PageSkeleton>
                    //         <Loading />
                    //         </PageSkeleton>
                    // )
                }
            </Modal.Section>
        </ModalWrapper>
    );
}

export default memo(Settings);
