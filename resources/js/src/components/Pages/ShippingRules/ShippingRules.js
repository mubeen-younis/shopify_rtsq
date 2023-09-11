import { useCallback, useEffect, useState } from "react";
import {
    Card,
    CheckshippingRule,
    Stack,
    TextField,
    FormLayout,
    Button,
    TextStyle,
    DataTable,
    Loading,
    Page,
} from "@shopify/polaris";
import { dispatchAlert, toggleModalDisplay } from "../../../Actions/Locations";
import { useDispatch, useSelector } from "react-redux";
import STATES from "../../../Constants/states";
import PageSkeleton from "../../PageSkeleton";
import axios from "../../../index";
import AddShippingRule from "./AddShippingRule";
import {
    getShippingRules,
    saveShippingRulesSettings,
    toggleShippingRulesAvailability,
} from "../../../Actions/ShippingRulesAction";

const rowTypes = ["text", "numeric", "numeric", "text", "text"];

const headings = ["Rule Name", "Type", "Filters", "Available", "Action"];

const ShippingRules = () => {
    const [state, setState] = useState(STATES.shippingRuleSizesSettings);
    const [shippingRuleState, setShippingRuleState] = useState(
        STATES.shippingRules
    );
    const [loaderId, setLoaderId] = useState(null);

    const { modal, alertMessageType, shopOrigin, host } = useSelector(
        (state) => state.app
    );
    const { shippingRules } = useSelector((state) => state.shippingRules);
    const dispatch = useDispatch();

    useEffect(() => {
        if (!shippingRules) {
            dispatch(getShippingRules(shopOrigin));
        }
    }, [shippingRules, dispatch, shopOrigin]);

    // const handleStateChange = useCallback((name, val) => {
    //     setState((prevState) => ({
    //         ...prevState,
    //         [name]: val,
    //     }));
    // }, []);

    // const shippingRuleSizeSubmit = useCallback(() => {
    //     if (validateCappedAmount()) {
    //         dispatch({
    //             type: "TOGGLE_BOX_SIZE_STATUS",
    //             payload: state.status === 1 ? true : false,
    //         });
    //         dispatch(saveShippingRulesSettings(state, shopOrigin, host));
    //     }
    // }, [dispatch, host, shopOrigin, state, validateCappedAmount]);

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
                    plain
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
                    plain
                    destructive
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
                          rule_type,
                          filter_name,

                          <Button
                              plain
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
        <Page>
            <Card>
                <Card.Section>
                    <FormLayout>
                        <Stack distribution="trailing">
                            <Button
                                primary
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
                        </Stack>

                        <AddShippingRule
                            shippingRuleState={shippingRuleState}
                            setShippingRuleState={setShippingRuleState}
                        />

                        {/* {shippingRules && shippingRules.length > 0 && ( */}
                        <DataTable
                            columnContentTypes={rowTypes}
                            headings={headings}
                            rows={formatRowsData("shippingRules")}
                            footerContent={
                                shippingRules && shippingRules.length
                                    ? ""
                                    : "No data found!"
                            }
                        />
                        {/* )} */}
                    </FormLayout>
                </Card.Section>
            </Card>
        </Page>
    ) : (
        <PageSkeleton>
            <Loading />
        </PageSkeleton>
    );
};

export default ShippingRules;
