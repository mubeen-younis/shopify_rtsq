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
        $connectionSettings = removeKeyValues($toRemoveKeys, (array) $request);
        $response = InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
        if (isset($response['data']['save']) && $response['data']['save'] == 1) {
            QuoteSettings::addOrUpdateQuoteSettings($response['data']['installed_provider_uuid'], self::defaultQuoteSettings());
        }
        return responseContent($response);
    }

// You Can Override if you want to do customization in quote settings
    /*  public static function saveQuoteSettings($params)
    {
    dd(29);
    }*/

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
            'domestic_select_all' => false,
            'international_select_all' => false,
            'services' => array(
                'domestic' => array(
                    'FCM' => false,
                    'PME' => false,
                    'PM' => false,
                    'PMFR' => false,
                    'RG' => false,
                ),

                'international' => array(
                    'PMIE' => false,
                    'PMI' => false,
                    'PMIFRB' => false,
                    'FCPIS' => false,
                ),
            ),
            'markups' => array(
                'FCM_mark' => null,
                'PME_mark' => null,
                'PM_mark' => null,
                'PMFR_mark' => null,
                'RG_mark' => null,
                'PMIE_INT_mark' => null,
                'PMI_INT_mark' => null,
                'PMIFRB_INT_mark' => null,
                'FCPIS_INT_mark' => null,
            ),
            'handling_fee' => '',
            'quote_details' => 1,
        );
    }

}
