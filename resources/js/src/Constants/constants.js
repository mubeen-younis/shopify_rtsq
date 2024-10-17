const slugs = {
    FEDEX_SLUG: "Fedex",
    GC_SLUG: "TmsLogistics",
    CDN_SLUG: "CdnLogistics",
    ESTES_SLUG: "Estes",
    FEDEX_SMALL: "FedexSmall",
    SAIA_SLUG: "Saia",
    DAYLIGHT_SLUG: "Daylight",
    TQL_SLUG: "Tql",
    FREIGHTQUOTE_SLUG: "FreightQuote",
    TRINET_SLUG: "TrinetSmall",
    REDHAWK_SLUG: "Redhawk",
    ECHO_SLUG: "EchoLogistics",
    UPSSMALL_SLUG: "UpsSmall",
    USPSSMALL_SLUG: "UspsSmall",
    CANADAPOSTSMALL_SLUG: "CanadaPostSmall",
    TRINET_GQL_SLUG: "TrinetGQL",
    PRIORITY_SLUG: "Priority",
    FREIGHTQUOTE_CHR_SLUG: "FreightQuoteCHR",
    UPSShipEngine_SLUG: "UPSShipEngine",
    RANDL_SLUG: "RANDL",
    POLARIS_SLUG: "Polaris",
    XPO_SLUG: "XPO",
    CENTRAL_TRANSPORT_SLUG: "CentralTransport",
    FEDEX_CHR_SLUG: "FedexCHR",
    ODFL_SLUG: "ODFL",
    UNISHIPPERS_LTL_SLUG: "UniShippersLtl",
    ABFFreight_SLUG: "ABFFreight",
    ROADRUNNER_SLUG: "RoadRunner",
    WWEXGROUPSMALL_SLUG: "WWEXGroupSmall",
    QUICKTRANSFER_SLUG: "QuickTransfer",
};

//export const MARKUP_REGEX = /^[1-9]{1}(\d{1,2})?(\.\d{2})?%?$/;
export const MARKUP_ERROR =
    "Markup value format should be like 100.22 or 10%, only 2 decimal places are allowed & a max of 7 characters are allowed.";
export const MARKUP_REGEX = /^[-+]?\d{1,7}(?:\.\d+)?%?$/;
//export const MARKUP_ERROR =("Markup value format should be like 100.22/-100.22 or 10%/-10%, only 2 decimal places are allowed & a max of 7 characters are allowed.");

export const HAZARDOUS_FEE_REGEX = /^[1-9]{1}(\d{1,2})?(\.\d{2})?$/;
export const HAZARDOUS_FEE_ERROR =
    "Hazardous fee format should be 100 or 100.20 and only 2 digits are allowed after the decimal point.";
export const ALPHA_NUMERIC_REGEX = /^([a-zA-Z0-9\.\@ _-]+)$/;
export const ALPHA_NUMERIC_AND_SPECIAL_CHARS_REGEX =
    /^([a-zA-Z0-9!@#\$%\^\&*\)\(+=. _-]+)$/;
export const INTEGER_LENGTH_REGEX = /^\d{1,8}(\.\d{1,2})?$/;

export const CONNECTION_BUTTONS_STYLE = {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: "5px",
};

export const CONNECTION_BUTTONS_WIDTH = {
    display: "inline-block",
    width: "5px",
};

export default slugs;
