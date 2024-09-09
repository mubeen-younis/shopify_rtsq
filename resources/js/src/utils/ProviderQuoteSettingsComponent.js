import CDNQuoteSettings from "../components/installed_providers/CDN/QuoteSettings";
import FedexQuoteSettings from "../components/installed_providers/Fedex/QuoteSettings";
import TMSQuoteSettings from "../components/installed_providers/GainConsulting/QuoteSettings";
import FedexSmallQuoteSettings from "../components/installed_providers/FedexSmall/QuoteSettings";
import SaiaQuoteSettings from "../components/installed_providers/Saia/QuoteSettings";
import DayLightQuoteSettings from "../components/installed_providers/DayLight/QuoteSettings";
import TQLQuoteSettings from "../components/installed_providers/TQL/QuoteSettings";
import FreightQuoteQuoteSettings from "../components/installed_providers/FreightQuoteLtl/QuoteSettings";
import TrinetQuoteSettings from "../components/installed_providers/Trinet/QuoteSettings";
import RedHawkQuoteSettings from "../components/installed_providers/Redhawk/QuoteSettings";
import EchoLogisticsQuoteSettings from "../components/installed_providers/EchoLogistics/QuoteSettings";
import UPSQuoteSettings from "../components/installed_providers/UpsSmall/QuoteSettings";
import USPSQuoteSettings from "../components/installed_providers/USPS/QuoteSettings";
import CanadaPostConnectionSetting from "../components/installed_providers/CanadaPost/QuoteSettings";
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

import slugs from "../Constants/constants";

export const providerQuoteSettingsComponents = (slug) => {
    const providerQuoteSettingsComponents = [
        <FedexQuoteSettings />,
        <TMSQuoteSettings />,
        <CDNQuoteSettings />,
        <EstesQuoteSettings />,
        <FedexSmallQuoteSettings />,
        <SaiaQuoteSettings />,
        <DayLightQuoteSettings />,
        <TQLQuoteSettings />,
        <FreightQuoteQuoteSettings />,
        <TrinetQuoteSettings />,
        <RedHawkQuoteSettings />,
        <EchoLogisticsQuoteSettings />,
        <UPSQuoteSettings />,
        <USPSQuoteSettings />,
        <CanadaPostConnectionSetting />,
        <TrinetGQLQuoteSettings />,
        <PriorityQuoteSettings />,
        <FreightQuoteChrQuoteSettings />,
        <UPSShipEngineQuoteSettings />,
        <RANDLQuoteSettings />,
        <PolarisQuoteSettings />,
        <XPOQuoteSettings />,
        <CentralTransportQuoteSettings />,
        <FedexCHRQuoteSettings />,
        <ODFLQuoteSettings />,
        <UniShippersLtlQuoteSettings />,
        <ABFFreightQuoteSettings />,
        <RoadRunnerLtlQuoteSettings />,
        <WWEXGroupSmallQuoteSettings />,
    ];

    return providerQuoteSettingsComponents[Object.values(slugs).indexOf(slug)];
};
