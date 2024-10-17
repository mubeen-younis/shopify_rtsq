import { getProviderCarriers } from "../Actions/Carrriers";
import { getProviderQuoteSettings } from "../Actions/Providers";
import { memo, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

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

            dispatch(getProviderQuoteSettings(uuid, route, shopOrigin));
            dispatch(getProviderCarriers(shopOrigin, id));
            setPvdId(id);
        }
    }, [dispatch, id, installedProviders, pvdId, shopOrigin]);

    return (
        <>
            {action == "quote" && <QuoteSettings id={id} slug={slug} />}
            {action == "carrier" && <Carriers slug={slug} id={id} />}
            {/* <TabsLayout slug={slug} id={id} /> */}
        </>
    );
}

export default memo(FedEx);
