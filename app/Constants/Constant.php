<?php

namespace App\Constants;

class Constant
{
    // constants
    const WAREHOUSE = 1;
    const DROPSHIP = 2;
    const TEST_TYPE = 1;
    const JOB_TIMEOUT = 3600;
    const APP_NAME = 'Real Time Shipping Quotes';

    const REG_SER_ERR_MSG = 'Real Time Shipping Quotes is already configured';
    const GOOGLE_DISTANCE_MATRIX_API_KEY = 'AIzaSyAEpMbPnNPg2I2_X_65ulD9eHCH5KG7Exc';
    const GOOGLE_LOCATION_API_KEY = 'AIzaSyADPlm4GliK0B0HpHn6kKLJ2XAH7b3hd2w';
    const SMARTY_AUTH_ID = '08c1de68-5ad4-51e0-2347-570cffad9270';
    const SMARTY_AUTH_TOKEN = 'mWpMet3Osmtl4raNPJY8';
    const SUPPORT_MAIL = 'support@eniture.com';
    const SUPPORT_MAIL_NAME = 'Eniture Technology';
    const ACTIVE_PROVIDER_FLAG = 1;
    const BASIC_PROVIDER_LIMIT = 1;
    const STANDARD_PROVIDER_LIMIT = 3;
    const ADVANCED_PROVIDER_LIMIT = 5;
    const HUBSPOT_PROPERTY_APP_NAME = 'Shopify Real Time Shipping Quotes';
    const INVALID_CREDS_MSG = 'Invalid credentials';
    const MULTI_BOX_PACKAGING = 'mbp';
    const PALLET_PACKAGING = 'pallet';
    const SEVERE_BOXING_ERROR = 1;
    const NOTICE_BOXING_ERROR = 2;
    const USAGE_BASE_CHARGE_DESC = "Charging yesterdays's addon transactions of store";
    const UNPACKED_BOX_URL = "https://images.eniture.com/d549b90ece00d180c5b69a51b6354842/20221207/cd59328e85619fe6b0dc52aa4db034c7/1670418636-7316-1129122.png";
    const BOXING_MSG = "Error in packaging your items";
    const TEST_CONN_SUCCESS_MSG = 'Test connection successful';
    const SBS_USERNAME = 'paul.birkhead@eniture.com';
    const SBS_PASSWORD = 'f0b88cbd8a7c62db802e160ca9ef6efb';
    const FEDEX_SMALL_NAME = 'FedexSmall';
    const USPS_SMALL_NAME = 'Usps';
    const TRINET_GQL_NAME = 'TrinetGQL';
    const CANADA_POST_SMALL_NAME = 'CanadaPostSmall';
    const NORMAL_PACKAGING = 'normal_packaging';
    const ONE_RATE = 'one_rate';
    const DEF_CAPPED_AMOUNT = 60;
    const NOTIFY_ON_PERCENT = 80;
    const PLAN_LIMIT_MSG = 'Plan limit reached ! You are not allowed to activate more providers, deactivate an installed provider Or upgrade your plan';
    const SBS_TERMS = '3 cents per packaging solution when the optional feature is enabled.';
    const CAPPED_AMOUNT_SUBJECT = 'Low Balance Alert.';
    const SMALL_MULTI_LABEL = 'Shipping';
    const LTL_MULTI_LABEL = 'Freight';
    const TRUCKLOAD_MULTI_LABEL = 'Truckload Service';
    const MULTI_IDENTIFIER = '--multi';
    const FREE_SHIPPING = 'Free Shipping';
    const DELIVERY_DAYS_LABEL = 'Intransit Days:';
    const DELIVERY_DATE_LABEL = 'Expected Delivery By';
    const DEF_PKGING_MODE = 'bins_utilization';

    const DEF_PKGING_MODE_SBS_DISABLED = 'ship_as_one';

    const CHEAPEST_RULE_TYPE = 'showcheapest';

    const R_SUFFIX = '(R)';
    const L_SUFFIX = '(L)';
    const A_SUFFIX = '(A)';
    const P_SUFFIX = '(P)';

    const R_L_SUFFIX = '(R | L)';

    const R_P_SUFFIX = '(R | P)';

    const L_P_SUFFIX = '(L | P)';

    const R_L_P_SUFFIX = '(R | L | P)';

    const T_SUFFIX = '(T)';

    const LARGE_CART_SETTING_VALUE = 'largecartsettings';
    const CHEAPEST_APPLY_TO_BOTH = 'shipmentTypeBoth';
    const CHEAPEST_PARCEL_OR_LTL = 'cheapestParcelOrLTL';
    const CHEAPEST_APPLY_TO_LTL = 'ltl';
    const CHEAPEST_APPLY_TO_PARCEL = 'parcel';

    const MIN_REQUIRE_FOR_CHEAPEST = 2;

    const SIMPLE_LTL_LABEL = 'Freight';

    const REPLACE_3D_URL = 'http://images-us-east.api.3dbinpacking.com';
    const REPLACE_WITH_3D_URL = 'https://images.eniture.com';

    const GOOGLE_HITS_LIMIT_PER_DAY = 1000;

    const GOOGLE_HITS_LIMIT_MESSAGE = "Exceeds total hits count per day.";

    const SMARTY_ADDRESS_CACHE = "smarty_address_cache";

    const DISTANCE_LOOKUP_CACHE = "distance_lookup";

    const ADDRESS_DETAIL_FROM_ZIP = "address_detail_from_zip";

    const DAYS_OLD_DATA = 15;


}
