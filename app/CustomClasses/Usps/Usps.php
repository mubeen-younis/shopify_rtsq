<?php

namespace App\CustomClasses\Usps;

use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;

class Usps extends CarrierProviders
{

    public function __construct()
    {
        parent::__construct();

    }

    /**
     * @param $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */

    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constant::TEST_TYPE) {
            return UspsTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        $response = InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
        if (isset($response['data']['save']) && $response['data']['save'] == 1) {
            QuoteSettings::addOrUpdateQuoteSettings($response['data']['installed_provider_uuid'], self::defaultQuoteSettings());
        }
        return responseContent($response);
    }

    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return UspsCompileQuotes::getQuotesRequest($provSett, $objectData);
    }

    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return UspsCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return UspsCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return UspsCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }

    public static function defaultQuoteSettings()
    {
        return array(
            'domestic_select_all' => true,
            'international_select_all' => true,
            'services' => array(
                'domestic' => array(
                    // These are for checkbox to be checked
                    'FCM' => true,
                    'PME' => true,
                    'PM' => true,
                    'PMFR' => true,
                    'RG' => true,
                    //-------///
                    'Priority_Mail_Express' => true,
                    'Priority_Mail' => true,
                    'Priority_Mail_Flat_Rate' => true,
                    'Retail_Ground' => true,

                ),

                'international' => array(
                    // These are for checkbox to be checked
                    'PMIE' => true,
                    'PMI' => true,
                    'PMIFRB' => true,
                    'FCPIS' => true,
                    //-------///

                    'Priority_Mail_International_Express' => true,
                    'Priority_Mail_International' => true,
                    'Priority_Mail_International_Flat_Rate_Box' => true,
                    'First-Class_Package_International_Service' => true,
                ),
            ),
            'markups' => array(
//                'FCM_mark' => null,
//                'PME_mark' => null,
//                'PM_mark' => null,
//                'PMFR_mark' => null,
//                'RG_mark' => null,
//                'PMIE_INT_mark' => null,
//                'PMI_INT_mark' => null,
//                'PMIFRB_INT_mark' => null,
//                'FCPIS_INT_mark' => null,
                // Added after that Ground Advantage change
                'Priority_Mail_Express_mark' => null,
                'Priority_Mail_mark' => null,
                'Priority_Mail_Flat_Rate_mark' => null,
                'Retail_Ground_mark' => null,
                'Priority_Mail_International_Express_INT_mark' => null,
                'Priority_Mail_International_INT_mark' => null,
                'Priority_Mail_International_Flat_Rate_Box_INT_mark' => null,
                'Class_Package_International_Service_INT_mark' => null,
            ),
            'pricing_level' => "retail",
            'handling_fee' => '',
            'quote_details' => 1,
        );
    }

}
