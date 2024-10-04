import { useEffect, useCallback, memo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Page, List, Card, Button, Text } from "@shopify/polaris";
import { getPlans, chargePlan } from "../../Actions/Actions";
import PageSkeleton from "../../components/PageSkeleton";
import "@shopify/polaris/build/esm/styles.css";
import AppBridgeLoaderComponent from "../../utils/AppBridgeLoaderComponent";

function Plans() {
    const { plans, shopOrigin, host, activePlan, alertMessageType } =
        useSelector((state) => state?.app);
    const dispatch = useDispatch();
    const [loaderId, setLoaderId] = useState(null);

    const selectPlan = useCallback(
        (id) => {
            dispatch(chargePlan(id, shopOrigin, host));
        },
        [dispatch, shopOrigin, host]
    );

    useEffect(() => {
        if (!plans && shopOrigin) {
            dispatch(getPlans(shopOrigin));
        }
    }, [dispatch, shopOrigin, plans]);

    return plans && plans.length > 0 ? (
        <Page title="Plans">
            <div className={"row pricing-cards"}>
                <div className={"col-xl-12 mb-5 mt-4 text-center"}>
                    <Text variant="headingMd" as="h6">
                        Selectttt a plan that meets your needssss.
                    </Text>
                    {/* <p>Select a plan that meets your needs.</p> */}
                </div>
                {plans.map((plan) => (
                    <div className="col-xl-4 mb-5" key={plan.name}>
                        <Card sectioned title={plan.name}>
                            <div
                                className={"amount-area text-center mb-5 mt-4"}
                            >
                                <span className={"amount"}>${plan.price} </span>{" "}
                                <span className={"currency"}>USD</span>
                                <div className={"period"}>per month</div>
                            </div>

                            <Button
                                variant="primary"
                                //tone="success"
                                fullWidth
                                onClick={() => {
                                    setLoaderId(plan.id);
                                    selectPlan(plan.id);
                                }}
                                disabled={activePlan?.id === plan.id}
                                loading={
                                    alertMessageType === "loading" &&
                                    plan.id === loaderId
                                }
                            >
                                {activePlan?.id === plan.id
                                    ? "Active Plan"
                                    : "Select Plan"}
                            </Button>

                            <div className="plan_list">
                                <List type="bullet">
                                    {plan?.terms?.split(";").map((term) => (
                                        <List.Item key={term}>{term}</List.Item>
                                    ))}
                                </List>
                            </div>
                        </Card>
                    </div>
                ))}
            </div>
        </Page>
    ) : (
        <PageSkeleton>
            <AppBridgeLoaderComponent />
        </PageSkeleton>
    );
}

export default memo(Plans);
