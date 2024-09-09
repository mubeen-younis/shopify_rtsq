import { getProviderCarriers } from "../Actions/Carrriers";
import { getProviderQuoteSettings } from "../Actions/Providers";
import { Fragment, memo, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import TabsLayout from "../tabs_layout/tabs";
import QuoteSettings from "./QuoteSettings";
import Carriers from "./Carriers";

function FedEx({ slug, id, action = "quote" }) {
    const [pvdId, setPvdId] = useState(0);
    //const { slug, id } = useParams();
    const dispatch = useDispatch();
    const { shopOrigin, installedProviders } = useSelector(
        (state) => state.app
    );

    useEffect(() => {
        if (pvdId !== id) {
            const { route, uuid } = installedProviders.find(
                (ip) => ip.uuid === id
            );

            console.log("ddsss", uuid);
            dispatch(getProviderQuoteSettings(uuid, route, shopOrigin));
            dispatch(getProviderCarriers(shopOrigin, id));
            setPvdId(id);
        }
    }, [dispatch, id, installedProviders, pvdId, shopOrigin]);

    return (
        <Fragment>
            {action == "quote" && <QuoteSettings id={id} slug={slug} />}
            {action == "carrier" && <Carriers slug={slug} id={id} />}
            {/* <TabsLayout slug={slug} id={id} /> */}
        </Fragment>
    );
}

export default memo(FedEx);
