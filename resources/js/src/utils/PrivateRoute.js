import { Route, Redirect } from "react-router-dom";
import { useSelector } from "react-redux";
import { useEffect } from "react";

const PrivateRoute = ({ component: Component, ...rest }) => {
    const { appStatus } = useSelector((state) => state.app);

    useEffect(() => {}, [appStatus.status]);

    return (
        <Route
            {...rest}
            render={(props) => {
                return !appStatus.status ? (
                    <Redirect to="/" />
                ) : (
                    <Component {...props} />
                );
            }}
        />
    );
};

export default PrivateRoute;
