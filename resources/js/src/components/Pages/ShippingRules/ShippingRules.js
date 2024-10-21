import { useCallback, useEffect, useState } from "react";
import {
    Card,
    FormLayout,
    Button,
    DataTable,
    Page,
    Modal,
} from "@shopify/polaris";
import { dispatchAlert, toggleModalDisplay } from "../../../Actions/Locations";
import { useDispatch, useSelector } from "react-redux";
import STATES from "../../../Constants/states";
import PageSkeleton from "../../PageSkeleton";
import axios from "../../../index";
import AddShippingRule from "./AddShippingRule";
import {
    deleteShippingRules,
    getShippingRules,
    toggleShippingRulesAvailability,
} from "../../../Actions/ShippingRulesAction";
import ModalWrapper from "../../../utils/ModalComponent";
import AppBridgeLoaderComponent from "../../../utils/AppBridgeLoaderComponent";

const rowTypes = ["text", "numeric", "numeric", "text", "text"];

const headings = ["Rule Name", "Type", "Filters", "Available", "Action"];

const ShippingRules = () => {
    const [shippingRuleState, setShippingRuleState] = useState(
        STATES.shippingRules
    );
    const [loaderId, setLoaderId] = useState(null);

    const { modal, alertMessageType, shopOrigin, host } = useSelector(
        (state) => state.app
    );

    const { shippingRuleInfo } = useSelector((state) => state.shippingRules);
    const { shippingRules } = useSelector((state) => state.shippingRules);
    const dispatch = useDispatch();

    useEffect(() => {
        if (!shippingRules) {
           dispatch(getShippingRules(shopOrigin));
        //    console.log(shippingRuleState , 'rules state')
        }
        // console.log(shippingRuleState , 'rules state out')
    }, [shippingRules, dispatch, shopOrigin]);

    const editShippingRule = useCallback(
        async (shippingRule_uuid) => {
            setShippingRuleState(null);

            try {
                dispatch(dispatchAlert(false, null, "loading"));

                const { data } = await axios.get("get_shipping_rule", {
                    params: {
                        shippingRule_uuid,
                        store_url: shopOrigin,
                    },
                });

                if (!data.error) {
                    setShippingRuleState({
                        ...STATES.shippingRules,
                        ...data.data.shipping_rule_detail,
                    });
                }

                dispatch(
                    dispatchAlert(
                        data.error,
                        data.message,
                        data.error ? "error" : "success"
                    )
                );
            } catch (err) {
                console.error(err);
                dispatch(dispatchAlert(false, "", null));
                setShippingRuleState(STATES.shippingRules);
            }
        },
        [dispatch, shopOrigin]
    );

    const listActions = useCallback(
        (type = "", shippingRule_uuid) => (
            <div className="action-inline">
                <Button
                    variant="plain"
                    onClick={() => {
                        dispatch({
                            type: "SET_SHIPPING_RULE_ID",
                            payload: {
                                id: shippingRule_uuid,
                            },
                        });
                        editShippingRule(shippingRule_uuid);

                        dispatch(
                            toggleModalDisplay(true, "SHIPPING_RULE_MODAL")
                        );
                    }}
                >
                    Edit{" "}
                </Button>
                <span className="add-space-bw"> | </span>
                <Button
                    variant="plain"
                    tone="critical"
                    onClick={() => {
                        dispatch(
                            toggleModalDisplay(true, "SHIPPING_RULE_DELETE")
                        );
                        dispatch({
                            type: "SET_SHIPPING_RULE_ID",
                            payload: { id: shippingRule_uuid },
                        });
                    }}
                >
                    Delete
                </Button>
            </div>
        ),
        [dispatch, editShippingRule]
    );

    const getFormattedFilterName = useCallback((rule_type) => {
        const formattedNames = {
            hidemethods: "Hide Methods",
            surcharge: "Surcharge",
            discount: "Discount",
            overriderates: "Override Rates",
            showcheapest: "Show Cheapest Rates",
            freeshipping: "Free Shipping",
            largecartsettings: "Large Cart Settings",
        };

        return formattedNames[rule_type] ?? "";
    }, []);

    const formatRowsData = useCallback(
        (type, product_id = null) => {
            return shippingRules && shippingRules.length > 0
                ? shippingRules.map(
                      ({
                          rule_name,
                          rule_type,
                          filter_name,
                          available,
                          uuid,
                      }) => [
                          rule_name,
                          getFormattedFilterName(rule_type),
                          filter_name,

                          <Button
                              variant="plain"
                              onClick={() => {
                                  setLoaderId(uuid);
                                  dispatch(
                                      toggleShippingRulesAvailability(
                                          uuid,
                                          available ? false : true,
                                          shopOrigin
                                      )
                                  );
                              }}
                              loading={
                                  !modal.open &&
                                  alertMessageType === "loading" &&
                                  loaderId === uuid
                              }
                          >
                              {available ? "Yes" : "No"}
                          </Button>,
                          listActions("shippingRules", uuid),
                      ]
                  )
                : [];
        },
        [
            alertMessageType,
            shippingRules,
            dispatch,
            listActions,
            loaderId,
            modal.open,
            shopOrigin,
        ]
    );

    return true ? (
        <Page
            title="Shipping Rules"
            primaryAction={{
                content: "Add rule",
                onAction: () => {
                    setShippingRuleState(STATES.shippingRules);
                    dispatch(toggleModalDisplay(true, "SHIPPING_RULE_MODAL"));
                },
            }}
        >
            <Card>
                <FormLayout>
                    {/* <LegacyStack distribution="trailing">
                            <Button
                                variant="primary"
                                onClick={() => {
                                    setShippingRuleState(STATES.shippingRules);
                                    dispatch(
                                        toggleModalDisplay(
                                            true,
                                            "SHIPPING_RULE_MODAL"
                                        )
                                    );
                                }}
                            >
                                Add Rule
                            </Button>
                        </LegacyStack> */}

                    {/* {shippingRules && shippingRules.length > 0 && ( */}
                    <DataTable
                        columnContentTypes={rowTypes}
                        headings={headings}
                        rows={formatRowsData("shippingRules")}
                        footerContent={
                            shippingRules && shippingRules.length
                                ? ""
                                : "No rule defined!"
                        }
                    />
                    {/* )} */}
                </FormLayout>
            </Card>

            {modal.open && modal.type === "SHIPPING_RULE_MODAL" && (
                <AddShippingRule
                    shippingRuleState={shippingRuleState}
                    setShippingRuleState={setShippingRuleState}
                />
            )}

            {/* Delete Confirmation Modal */}
            <ModalWrapper
                title="Delete Shipping Rule"
                open={modal.open && modal.type === "SHIPPING_RULE_DELETE"}
                primaryAction={{
                    content: "Confirm",
                    onAction: () =>
                        dispatch(
                            deleteShippingRules(shippingRuleInfo, shopOrigin)
                        ),
                    loading:
                        alertMessageType === "loading" &&
                        modal.open &&
                        modal.type === "SHIPPING_RULE_DELETE",
                }}
                secondaryActions={[
                    {
                        content: "Cancel",
                        onAction: () => dispatch(toggleModalDisplay(false, "")),
                    },
                ]}
                type="SHIPPING_RULE_DELETE"
            >
                <Modal.Section>
                    <h3>Are you sure you want to delete the Shipping Rule?</h3>
                </Modal.Section>
            </ModalWrapper>
        </Page>
    ) : (
        <PageSkeleton>
            <AppBridgeLoaderComponent />
        </PageSkeleton>
    );
};

export default ShippingRules;
