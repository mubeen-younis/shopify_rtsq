<?php

namespace App\Constants;

use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\URL;

class Endpoints
{
    protected static $wsQaEndpoint = 'ws001.eniture-qa.com/index.php';
    protected static $wsDevEndpoint = 'ws001.eniture-qa.com/index.php';

    protected static $wsGoogleQAEndpoint = 'https://wsgcp.eniture-qa.com/addon/get_gcp_response.php?license=14f16cd88-21a6-11ef-9f47-c8ff28c8b722&platform=shopify&';
    protected static $wsGoogleProductionEndpoint = 'https://wsgcp.eniture.com/addon/get_gcp_response.php?license=4f16cd88-21a6-11ef-9f47-c8ff28c8b722&platform=shopify&';


    /**
     * @return string
     */
    public static function getFedexEndpoint()
    {

        return 'ws021.eniture.com';

    }


    public static function getSaiaEndpoint()
    {

        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        } else {
            return 'ws080.eniture.com';
        }

    }


    public static function getDaylightEndpoint()
    {
        return 'ws090.eniture.com';

    }

    public static function getUspsEndpoint()
    {

        return 'ws060.eniture.com';

    }


    public static function getFedexSmallEndpoint($test = 0)
    {
        if ($test == 1) {
            return 'ws025.eniture.com/s/fedex/fedex_shipment_rates_test.php';
        }
        return 'ws025.eniture.com/s/fedex/fedex_shipment_rates.php';

    }

    public static function getCdnLogEndpoint()
    {
        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        } else {
            return 'ws080.eniture.com';
        }
    }

    public static function getTmsLogEndpoint()
    {
        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        } else {
            return 'ws088tms.eniture.com';
        }

    }

    public static function getTqlEndpoint()
    {
        return 'ws078.eniture.com';

    }

    /**
     * If the environment is local or staging, return the value of the static variable . Otherwise, return the
     * production end-point.
     * </code>
     *
     * @return The endpoint for the Canada Post API.
     */
    public static function getCanadaPostEndPoint()
    {
        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        } else {
            return 'ws078.eniture.com';
        }
    }

    /**
     * If the environment is local or staging, return the QA endpoint. Otherwise, return the production endpoint
     *
     * @return The endpoint for the webservice.
     */
    public static function getPriorityEndPoint()
    {
        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        } else {
            return 'ws078.eniture.com';
        }
    }

    /**
     * If the environment is local or staging, return the QA endpoint. Otherwise, return the production
     * endpoint for CHR.
     *
     * @return string endpoint for the webservice.
     */
    public static function getFreightQuoteChrEndPoint()
    {
        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        } else {
            return 'ws054.eniture.com';
        }
    }

    /**
     * Return Redhawk Endpoint
     * @return string
     */
    public static function getRedhawkEndpoint()
    {
        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        } else {
            return 'ws077.eniture.com';
        }

    }


    /**
     * Return Redhawk Endpoint
     * @return string
     */
    public static function getXPOEndpoint()
    {
        if (App::environment('local')) {
            return self::$wsDevEndpoint;
        } elseif (App::environment('staging')) {
            return self::$wsQaEndpoint;
        } else {
            return 'ws009.eniture.com';
        }

    }


    /**
     * @return string
     */
    public static function getEchoEndpoint()
    {
        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        } else {
            return 'ws080.eniture.com';
        }

    }


    /**
     * Freight Quote Endpoint
     * @return string
     */
    public static function getFreightQuoteEndpoint()
    {
        return 'ws054.eniture.com';

    }

    /**
     * Returns ups small quotes endpoint
     * @return string
     */
    public static function getUpsSmallEndpoint()
    {
        return 'ws015.eniture.com/s/ups/ups_quotes.php';
    }

    /**
     * Returns ups small shipengine endpoint
     * @return string
     */
    public static function getUpsSmallViaShipEngineEndpoint()
    {
        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        } else {
            return 'ws078.eniture.com';
        }
    }

    /**
     * Returns ups small test endpoint
     * @return string
     */
    public static function getUpsSmallTestEndpoint()
    {
        return 'ws015.eniture.com/s/ups/auth.php';
    }


    /**
     * @return string
     */
    public static function getTrinetEndpoint()
    {
        return 'ws073.eniture.com/trinet-express/quotes.php';
    }

    /**
     * @return string
     */
    public static function getRANDLEndpoint()
    {
        if (App::environment('staging')) {
            return self::$wsQaEndpoint;
        }
        return 'ws021.eniture.com';
    }

    /**
     * @return string
     */
    public static function getPolarisEndpoint()
    {
        if (App::environment('staging')) {
            return self::$wsQaEndpoint;
        }
        return 'ws001.eniture.com/index.php';
    }

    /**
     * @return string
     */
    public static function getCentralTransportEndpoint()
    {
        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        }
        return 'ws001.eniture.com/index.php';
    }

    /**
     * @return string
     */
    public static function getFedexViaChrEndpoint()
    {
        return 'ws001.eniture.com/index.php';
    }

    /**
     * @return string
     */
    public static function getEstesEndpoint()
    {

        return 'ws001.eniture.com/index.php';
    }

    /**
     * @return string
     */
    public static function getODFLEndpoint()
    {
        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        }
        return 'ws033.eniture.com/index.php';

    }

    /**
     * @return string
     */
    public static function getUniShippersLtlEndpoint($test = false): string
    {
        if ($test) {
            return 'ws001.eniture.com/carriers/wwe-freight/speedfreightTest.php';
        } else {
            return 'eniture.com/ws/carriers/wwe-freight/speedFreightQuotes.php';
        }
    }

    /**
     * @return string
     */
    public static function getWWEXGroupSmallEndpoint($test = false): string
    {
        if ($test) {
            return 'ws002.eniture.com/carriers/wwe-small/speedshipTest.php';
        } else {
            return 'ws001.eniture.com/carriers/wwe-small/speedshipQuotes.php';
        }
    }

    /**
     * @return string
     */
    public static function getABFFreightEndpoint(): string
    {
        if (App::environment('staging')) {
            return self::$wsQaEndpoint;
        }
        return 'ws030.eniture.com/index.php';

    }

    /**
     * @return string
     */
    public static function getQuickTransferEndpoint(): string
    {
        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        }

        return 'ws078.eniture.com/index.php';

    }

    /**
     * @return string
     */
    public static function getRoadRunnerEndpoint(): string
    {
        if (App::environment('local', 'staging')) {
            return self::$wsQaEndpoint;
        }

        return 'ws030.eniture.com/index.php';

    }

    public static function smartyEndpoint()
    {
        return 'https://api.smartystreets.com/street-address';
    }


    public static function distanceMatrixUrl()
    {
        if (App::environment('local', 'staging')) {
            return self::$wsGoogleQAEndpoint;
        }
        return self::$wsGoogleProductionEndpoint;

    }


    public static function locationFromZip()
    {
        if (App::environment('local', 'staging')) {
            return self::$wsGoogleQAEndpoint;
        }
        return self::$wsGoogleProductionEndpoint;
        // return 'https://maps.googleapis.com/maps/api/geocode/json';
    }

    public static function carrierServiceUrl()
    {
        return removeHttp(URL::to('/api/get_quote'));
    }


    public static function chargeRedirectUrl()
    {
        if (App::environment('local')) {
            return 'rtsq-api.eniture-dev3.com/approveCharge';
        } elseif (App::environment('migration_test')) {
            return 'rtsq-api-migration-test.eniture-qa.com/approveCharge';
        } elseif (App::environment('staging')) {
            return 'rtsq-api.eniture-qa.com/approveCharge';
        } else {
            return 'rtsq-api.eniture.com/approveCharge';
        }
    }


    /**
     * @return string
     */
    public static function hubspotUrl()
    {
        if (App::environment('production')) {
            return 'https://ws080.eniture.com/eniture/hubspot/hubspot.php';
        } else {
            return 'https://ws001.eniture-qa.com/eniture/hubspot/hubspot.php';
        }
    }


    public static function binPackagingUrl()
    {
        return "https://us-east.api.3dbinpacking.com/packer/packIntoMany";

    }

    public static function palletPackagingUrl()
    {
        return "https://us-east.api.3dbinpacking.com/packer/palletPack";

    }

    public static function fdoValidateCompanyUrl()
    {
        if (App::environment('production')) {
            return "https://freightdesk.online/validate-company";
        } else if (App::environment('staging')) {
            return "https://freightdesk.eniture-qa.com/validate-company";
        } else {
            return "https://freightdesk.eniture-dev3.com/validate-company";
        }

    }

    public static function fdoShopifyConUrl()
    {
        if (App::environment('production')) {
            return "https://freightdesk.online/fdo-connectivity-to-shopify";
        } elseif (App::environment('staging')) {
            return "https://freightdesk.eniture-qa.com/fdo-connectivity-to-shopify";
        } else {
            return "https://freightdesk.eniture-dev3.com/fdo-connectivity-to-shopify";
        }

    }


    public static function fdoDisconnectUrl()
    {
        if (App::environment('production')) {
            return "https://freightdesk.online/disconnect-shopify-connection";
        } else if (App::environment('staging')) {
            return "https://freightdesk.eniture-qa.com/disconnect-shopify-connection";
        } else {
            return "https://freightdesk.eniture-dev3.com/disconnect-shopify-connection";
        }

    }

    public static function getEnitureAppCheckUrl()
    {
        if (App::environment('local')) {
            return "https://sws.eniture-dev3.com/api/checkAppInstalled";
        } elseif (App::environment('staging')) {
            return "https://sws.eniture-qa.com/api/checkAppInstalled";
        } else {
            return "https://sws.eniture.com/api/checkAppInstalled";
        }
    }

    /**
     * URL to update App installations
     * @return string
     */
    public static function wsGraphCronUrl(): string
    {
        if (App::environment('local', 'staging')) {
            return "https://ws001.eniture-qa.com/rtsq-installs/index.php";
        } else {
            return "https://ws001.eniture.com/rtsq-installs/index.php";
        }
    }
}
