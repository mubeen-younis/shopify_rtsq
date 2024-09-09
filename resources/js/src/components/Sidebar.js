import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { NavMenu } from "@shopify/app-bridge-react";
import { Link } from "react-router-dom"; // Import Link from React Router

const Sidebar = (props) => {
    const { installedProviders, activePlan, enitureAppsSync } = useSelector(
        (state) => state.app
    );

    useEffect(() => {}, [activePlan, installedProviders]);

    const smallProviderInstalled = installedProviders.some(
        (ip) => ip.type == 1 && ip.status == 1
    );

    const ltlProviderInstalled = installedProviders.some(
        (ip) => ip.type == 2 && ip.status == 1
    );

    return (
        <NavMenu>
            {!activePlan && (
                <Link to="/" rel="home">
                    Home
                </Link>
            )}
            {activePlan && (
                <>
                    {" "}
                    <Link to="/plans">Plans</Link>
                    <Link to="/providers" rel="home">
                        Providers
                    </Link>
                    <Link to="/locations">Warehouses</Link>
                    <Link to="/rad">Address Type Settings</Link>
                    <Link to="/shipping_rules">Shipping Rules</Link>
                    {smallProviderInstalled && (
                        <Link to="/box_sizes">Box Sizes</Link>
                    )}
                    {ltlProviderInstalled && <Link to="/pallets">Pallets</Link>}
                    {enitureAppsSync && (
                        <Link to="/sync_products">Sync Products</Link>
                    )}
                    <Link to="/import_csv">Import CSV</Link>
                    <Link to="/fdo">FreightDesk Online</Link>
                    <Link to="/support">Support</Link>
                    <Link to="/user_guide">User Guide</Link>
                </>
            )}

            {/* {activePlan &&
                installedProviders &&
                installedProviders?.length > 0 &&
                installedProviders
                    ?.filter((ip) => ip?.status === 1)
                    ?.map(({ slug, nickname, uuid }) => (
                        <Link to={`/quote_settings/${slug}/${uuid}`} key={uuid}>
                            {nickname}
                        </Link>
                    ))} */}
        </NavMenu>
    );
};

export default Sidebar;
