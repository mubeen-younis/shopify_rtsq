import { useSelector } from "react-redux";
import { Route, Switch } from "react-router";
import ImportCsv from "../components/Pages/Import-CSV";
import RendorProvider from "../components/RendorProvider";
import Plans from "../components/Pages/Plans";
import Locations from "../components/Pages/Locations";
import Carriers from "../components/Carriers";

import Providers from "../components/Pages/Providers";

import SyncProducts from "../components/Pages/SyncProducts";
import FDO from "../components/Pages/FDO";
import Support from "../components/Pages/Support";
import RAD from "../components/Pages/RAD";
import PrivateRoute from "../utils/PrivateRoute";
import BoxSizes from "../components/BoxSizing/BoxSizing";
import UserGuide from "./Pages/UserGuide";
import Pallets from "./Pallets/Pallets";
import ShippingRules from "./Pages/ShippingRules/ShippingRules";

const AppRoutes = (props) => {
    const { activePlan } = useSelector((state) => state.app);

    return (
        <>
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
                {/* <PrivateRoute
                    path="/quote_settings/:slug/:id"
                    component={RendorProvider}
                /> */}
            </Switch>
        </>
    );
};

export default AppRoutes;
