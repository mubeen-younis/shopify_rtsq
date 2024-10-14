import React, { Suspense, useEffect } from "react";
import { useSelector } from "react-redux";
import { Route, Switch } from "react-router";
import { useHistory } from "react-router-dom";
import PrivateRoute from "../utils/PrivateRoute";
import AppBridgeLoaderComponent from "../utils/AppBridgeLoaderComponent";

// Lazy load route components
const ImportCsv = React.lazy(() => import("../components/Pages/Import-CSV"));
const Plans = React.lazy(() => import("../components/Pages/Plans"));
const Locations = React.lazy(() => import("../components/Pages/Locations"));
const Carriers = React.lazy(() => import("../components/Carriers"));
const Providers = React.lazy(() => import("./Pages/Providers"));
const SyncProducts = React.lazy(() =>
    import("../components/Pages/SyncProducts")
);
const FDO = React.lazy(() => import("../components/Pages/FDO"));
const Support = React.lazy(() => import("../components/Pages/Support"));
const RAD = React.lazy(() => import("../components/Pages/RAD"));
const BoxSizes = React.lazy(() => import("../components/BoxSizing/BoxSizing"));
const UserGuide = React.lazy(() => import("./Pages/UserGuide"));
const Pallets = React.lazy(() => import("./Pallets/Pallets"));
const ShippingRules = React.lazy(() =>
    import("./Pages/ShippingRules/ShippingRules")
);

const AppRoutes = () => {
    const { activePlan } = useSelector((state) => state.app);
    const history = useHistory();

    // Redirect to / if there's no active plan and trying to access any route other than /
    useEffect(() => {
        if (!activePlan && window.location.pathname !== "/") {
            history.push("/");
        }
    }, [activePlan, history]);

    return (
        <Suspense fallback={<AppBridgeLoaderComponent />}>
            <Switch>
                <Route exact path="/">
                    {activePlan ? <Providers /> : <Plans />}
                </Route>

                <PrivateRoute path="/plans" component={Plans} />
                <PrivateRoute path="/providers" component={Providers} />
                <PrivateRoute path="/locations" component={Locations} />
                <PrivateRoute path="/box_sizes" component={BoxSizes} />
                <PrivateRoute path="/pallets" component={Pallets} />
                <PrivateRoute path="/rad" component={RAD} />
                <PrivateRoute path="/carriers" component={Carriers} />
                <PrivateRoute path="/sync_products" component={SyncProducts} />
                <PrivateRoute path="/fdo" component={FDO} />
                <PrivateRoute
                    path="/shipping_rules"
                    component={ShippingRules}
                />
                <PrivateRoute path="/support" component={Support} />
                <PrivateRoute path="/import_csv" component={ImportCsv} />
                <PrivateRoute path="/user_guide" component={UserGuide} />
                {/* 
                Uncomment and implement RendorProvider if needed
                <PrivateRoute
                    path="/quote_settings/:slug/:id"
                    component={RendorProvider}
                />
                */}
            </Switch>
        </Suspense>
    );
};

export default AppRoutes;
