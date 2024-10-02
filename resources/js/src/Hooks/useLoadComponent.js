import React, { useCallback } from "react";
import CDNQuoteSettingsComponent from "../components/installed_providers/CDN/QuoteSettings";
import TMSQuoteSettingsComponent from "../components/installed_providers/GainConsulting/QuoteSettings";
import FedexQuoteSettingsComponent from "../components/installed_providers/Fedex/QuoteSettings";
import EstesQuoteSettingsComponent from "../components/installed_providers/Estes/QuoteSettings";
import FedexSmallQuoteSettings from "../components/installed_providers/FedexSmall/QuoteSettings";
import SaiaQuoteSettings from "../components/installed_providers/Saia/QuoteSettings";
import DayLightQuoteSettings from "../components/installed_providers/DayLight/QuoteSettings";
import TQLQuoteSettings from "../components/installed_providers/TQL/QuoteSettings";
import FreightQuoteQuoteSettings from "../components/installed_providers/FreightQuoteLtl/QuoteSettings";
import RedhawkQuoteSettings from "../components/installed_providers/Redhawk/QuoteSettings";
import TrinetQuoteSettings from "../components/installed_providers/Trinet/QuoteSettings";
import EchoLogisticsQuoteSettings from "../components/installed_providers/EchoLogistics/QuoteSettings";
import UpsSmallQuoteSettings from "../components/installed_providers/UpsSmall/QuoteSettings";
import UspsSmallQuoteSettings from "../components/installed_providers/USPS/QuoteSettings";
import CanadaPostSmallQuoteSettings from "../components/installed_providers/CanadaPost/QuoteSettings";
import TrinetGQLQuoteSettings from "../components/installed_providers/TrinetGQL/QuoteSettings";
import PriorityQuoteSettings from "../components/installed_providers/Priority/QuoteSettings";
import FreightQuoteChrQuoteSettings from "../components/installed_providers/FreightQuoteChr/QuoteSettings";
import UPSShipEngineQuoteSettings from "../components/installed_providers/UPSShipEngine/QuoteSettings";
import RANDLQuoteSettings from "../components/installed_providers/RANDL/QuoteSettings";
import PolarisQuoteSettings from "../components/installed_providers/Polaris/QuoteSettings";
import XPOQuoteSettings from "../components/installed_providers/XPO/QuoteSettings";
import CentralTransportQuoteSettings from "../components/installed_providers/CentralTransport/QuoteSettings";
import FedexCHRQuoteSettings from "../components/installed_providers/FedexCHR/QuoteSettings";
import EstesQuoteSettings from "../components/installed_providers/Estes/QuoteSettings";
import ODFLQuoteSettings from "../components/installed_providers/ODFL/QuoteSettings";
import UniShippersLtlQuoteSettings from "../components/installed_providers/UniShippersLtl/QuoteSettings";
import ABFFreightQuoteSettings from "../components/installed_providers/ABFFreight/QuoteSettings";
import RoadRunnerLtlQuoteSettings from "../components/installed_providers/RoadRunner/QuoteSettings";
import WWEXGroupSmallQuoteSettings from "../components/installed_providers/WWEXGroupSmall/QuoteSettings";
import QuickTransferQuoteSettings from "../components/installed_providers/QuickTransfer/QuoteSettings";

import SLUGS from "../Constants/constants";

const useLoadComponent = () => {
    const loadComponent = useCallback(
        (
            slug,
            quoteSettingsState,
            setQuoteSettingsState,
            handleStateChange,
            id
        ) => {
            const componentProps = {
                state: quoteSettingsState,
                setQuoteSettingsState,
                handleChange: handleStateChange,
                id: id,
            };
            console.log("componentProps", componentProps);

            switch (slug) {
                case SLUGS.CDN_SLUG:
                    return <CDNQuoteSettingsComponent {...componentProps} />;
                case SLUGS.GC_SLUG:
                    return <TMSQuoteSettingsComponent {...componentProps} />;
                case SLUGS.FEDEX_SLUG:
                    return <FedexQuoteSettingsComponent {...componentProps} />;
                case SLUGS.ESTES_SLUG:
                    return <EstesQuoteSettingsComponent {...componentProps} />;
                case SLUGS.FEDEX_SMALL:
                    return <FedexSmallQuoteSettings {...componentProps} />;
                case SLUGS.SAIA_SLUG:
                    return <SaiaQuoteSettings {...componentProps} />;
                case SLUGS.DAYLIGHT_SLUG:
                    return <DayLightQuoteSettings {...componentProps} />;
                case SLUGS.TQL_SLUG:
                    return <TQLQuoteSettings {...componentProps} />;
                case SLUGS.FREIGHTQUOTE_SLUG:
                    return <FreightQuoteQuoteSettings {...componentProps} />;
                case SLUGS.REDHAWK_SLUG:
                    return <RedhawkQuoteSettings {...componentProps} />;
                case SLUGS.TRINET_SLUG:
                    return <TrinetQuoteSettings {...componentProps} />;
                case SLUGS.ECHO_SLUG:
                    return <EchoLogisticsQuoteSettings {...componentProps} />;
                case SLUGS.UPSSMALL_SLUG:
                    return <UpsSmallQuoteSettings {...componentProps} />;
                case SLUGS.USPSSMALL_SLUG:
                    return <UspsSmallQuoteSettings {...componentProps} />;
                case SLUGS.CANADAPOSTSMALL_SLUG:
                    return <CanadaPostSmallQuoteSettings {...componentProps} />;
                case SLUGS.TRINET_GQL_SLUG:
                    return <TrinetGQLQuoteSettings {...componentProps} />;
                case SLUGS.PRIORITY_SLUG:
                    return <PriorityQuoteSettings {...componentProps} />;
                case SLUGS.FREIGHTQUOTE_CHR_SLUG:
                    return <FreightQuoteChrQuoteSettings {...componentProps} />;
                case SLUGS.UPSShipEngine_SLUG:
                    return <UPSShipEngineQuoteSettings {...componentProps} />;
                case SLUGS.RANDL_SLUG:
                    return <RANDLQuoteSettings {...componentProps} />;
                case SLUGS.POLARIS_SLUG:
                    return <PolarisQuoteSettings {...componentProps} />;
                case SLUGS.XPO_SLUG:
                    return <XPOQuoteSettings {...componentProps} />;
                case SLUGS.CENTRAL_TRANSPORT_SLUG:
                    return (
                        <CentralTransportQuoteSettings {...componentProps} />
                    );
                case SLUGS.FEDEX_CHR_SLUG:
                    return <FedexCHRQuoteSettings {...componentProps} />;
                case SLUGS.ESTES_SLUG:
                    return <EstesQuoteSettings {...componentProps} />;
                case SLUGS.ODFL_SLUG:
                    return <ODFLQuoteSettings {...componentProps} />;
                case SLUGS.UNISHIPPERS_LTL_SLUG:
                    return <UniShippersLtlQuoteSettings {...componentProps} />;
                case SLUGS.ABFFreight_SLUG:
                    return <ABFFreightQuoteSettings {...componentProps} />;
                case SLUGS.ROADRUNNER_SLUG:
                    return <RoadRunnerLtlQuoteSettings {...componentProps} />;
                case SLUGS.WWEXGROUPSMALL_SLUG:
                    return <WWEXGroupSmallQuoteSettings {...componentProps} />;
                case SLUGS.QUICKTRANSFER_SLUG:
                    return <QuickTransferQuoteSettings {...componentProps} />;
                default:
                    break;
            }
        },
        []
    );

    return loadComponent;
};

export default useLoadComponent;
