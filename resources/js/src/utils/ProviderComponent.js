import CDNConnectionSettings from "../components/installed_providers/CDN/ConnectionSettings";
import FedexConnectionSettings from "../components/installed_providers/Fedex/ConnectionSettings";
import TMSConnectionSettings from "../components/installed_providers/GainConsulting/ConnectionSettings";
import FedexSmallConnectionSettings from "../components/installed_providers/FedexSmall/ConnectionSettings";
import SaiaConnectionSettings from "../components/installed_providers/Saia/ConnectionSettings";
import DayLightConnectionSettings from "../components/installed_providers/DayLight/ConnectionSettings";
import TQLConnectionSettings from "../components/installed_providers/TQL/ConnectionSettings";
import FreightQuoteConnectionSettings from "../components/installed_providers/FreightQuoteLtl/ConnectionSettings";
import TrinetConnectionSettings from "../components/installed_providers/Trinet/ConnectionSettings";
import RedHawkConnectionSettings from "../components/installed_providers/Redhawk/ConnectionSettings";
import EchoLogisticsConnectionSettings from "../components/installed_providers/EchoLogistics/ConnectionSettings";
import UPSConnectionSettings from "../components/installed_providers/UpsSmall/ConnectionSettings";
import USPSConnectionSettings from "../components/installed_providers/USPS/ConnectionSettings";
import CanadaPostConnectionSetting from "../components/installed_providers/CanadaPost/ConnectionSettings";
import TrinetGQLConnectionSettings from "../components/installed_providers/TrinetGQL/ConnectionSettings";
import PriorityConnectionSettings from "../components/installed_providers/Priority/ConnectionSettings";
import FreightQuoteChrConnectionSettings from "../components/installed_providers/FreightQuoteChr/ConnectionSettings";
import UPSShipEngineConnectionSettings from "../components/installed_providers/UPSShipEngine/ConnectionSettings";
import RANDLConnectionSettings from "../components/installed_providers/RANDL/ConnectionSettings";
import PolarisConnectionSettings from "../components/installed_providers/Polaris/ConnectionSettings";
import XPOConnectionSettings from "../components/installed_providers/XPO/ConnectionSettings";
import CentralTransportConnectionSettings from "../components/installed_providers/CentralTransport/ConnectionSettings";
import FedexCHRConnectionSettings from "../components/installed_providers/FedexCHR/ConnectionSettings";
import EstesConnectionSettings from "../components/installed_providers/Estes/ConnectionSettings";
import ODFLConnectionSettings from "../components/installed_providers/ODFL/ConnectionSettings";
import UniShippersLtlConnectionSettings from "../components/installed_providers/UniShippersLtl/ConnectionSettings";
import ABFFreightConnectionSettings from "../components/installed_providers/ABFFreight/ConnectionSettings";
import RoadRunnerLtlConnectionSettings from "../components/installed_providers/RoadRunner/ConnectionSettings";
import WWEXGroupSmallConnectionSettings from "../components/installed_providers/WWEXGroupSmall/ConnectionSettings";
import QuickTransferConnectionSettings from "../components/installed_providers/QuickTransfer/ConnectionSettings";

import slugs from "../Constants/constants";

export const providerComponent = (slug) => {
    const providerComponents = [
        <FedexConnectionSettings />,
        <TMSConnectionSettings />,
        <CDNConnectionSettings />,
        <EstesConnectionSettings />,
        <FedexSmallConnectionSettings />,
        <SaiaConnectionSettings />,
        <DayLightConnectionSettings />,
        <TQLConnectionSettings />,
        <FreightQuoteConnectionSettings />,
        <TrinetConnectionSettings />,
        <RedHawkConnectionSettings />,
        <EchoLogisticsConnectionSettings />,
        <UPSConnectionSettings />,
        <USPSConnectionSettings />,
        <CanadaPostConnectionSetting />,
        <TrinetGQLConnectionSettings />,
        <PriorityConnectionSettings />,
        <FreightQuoteChrConnectionSettings />,
        <UPSShipEngineConnectionSettings />,
        <RANDLConnectionSettings />,
        <PolarisConnectionSettings />,
        <XPOConnectionSettings />,
        <CentralTransportConnectionSettings />,
        <FedexCHRConnectionSettings />,
        <ODFLConnectionSettings />,
        <UniShippersLtlConnectionSettings />,
        <ABFFreightConnectionSettings />,
        <RoadRunnerLtlConnectionSettings />,
        <WWEXGroupSmallConnectionSettings />,
        <QuickTransferConnectionSettings />,
    ];

    return providerComponents[Object.values(slugs).indexOf(slug)];
};
