import React, { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Switch, Route, useLocation } from "react-router-dom";
import axios from "axios";
import { AppProvider } from "@shopify/polaris";
import translation from "@shopify/polaris/locales/en.json";
import { Provider } from "react-redux";
import qs from "query-string";

import store from "./redux/store";
import Link from "./utils/link";
import attachBearerHeader from "./utils/authToken";

import ErrorBoundary from "./Error/ErrorBoundary";

// Lazy loading the components
const App = lazy(() => import("./App"));
const Install = lazy(() => import("./components/Pages/Install"));
// const ApproveCharge = lazy(() => import("./components/Pages/ApproveCharge"));
const ProductSettings = lazy(() =>
    import("./components/Product Settings/ProductSettings")
);
const OrderDetail = lazy(() => import("./components/Order Detail/OrderDetail"));
const BoxPackaging = lazy(() =>
    import("./components/BoxPackaging/BoxPackaging")
);
const AppLogs = lazy(() => import("./components/Pages/AppLogs"));

// Styles
import "@shopify/polaris/build/esm/styles.css";
import "./styles/App.css";
import "./styles/bootstrap.css";
// import "./styles/responsive.css";
// import "./styles/index.css";
import PageSkeleton from "./components/PageSkeleton";
import AppBridgeLoaderComponent from "./utils/AppBridgeLoaderComponent";

axios.defaults.baseURL = `${process.env.MIX_REACT_APP_SHOPIFY_API_URL}`;

const params = qs.parse(window.location.search),
    instance = attachBearerHeader(params);

const container = document.getElementById("app");
const root = createRoot(container);

const dontShowappBridgeLoadersOnRoute = [
    "/install",
    "/app_logs",
    "/approveCharge",
];

const AppWrapper = () => {
    const location = useLocation();
    const showSkeleton = dontShowappBridgeLoadersOnRoute.includes(
        location.pathname
    );

    return (
        <Suspense
            fallback={
                showSkeleton ? <PageSkeleton /> : <AppBridgeLoaderComponent />
            }
        >
            <Switch>
                <Route exact path="/install" component={Install} />
                <Route exact path="/app_logs" component={AppLogs} />
                {/* <Route exact path="/approveCharge" component={ApproveCharge} /> */}
                <Route
                    exact
                    path="/product_detail"
                    component={ProductSettings}
                />
                <Route exact path="/order_detail" component={OrderDetail} />
                <Route
                    exact
                    path="/packaging_detail"
                    component={BoxPackaging}
                />
                <Route path="/" component={App} />
            </Switch>
        </Suspense>
    );
};

root.render(
    <React.StrictMode>
        <BrowserRouter>
            <Provider store={store}>
                <AppProvider i18n={translation} linkComponent={Link}>
                    <ErrorBoundary>
                        <AppWrapper />
                    </ErrorBoundary>
                </AppProvider>
            </Provider>
        </BrowserRouter>
    </React.StrictMode>
);

export default instance;
