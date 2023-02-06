<?php

namespace App\CustomClasses\CanadaPostSmall;

use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;

class CanadaPostSmall extends CarrierProviders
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
            return CanadaPostSmallTestConnection::testConnection($request);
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

    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return CanadaPostSmallCompileQuotes::getQuotesRequest($provSett, $objectData);
    }

    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return CanadaPostSmallCompileRates::getRatesResponse($response, $providerId, $objectData);
    }

    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return CanadaPostSmallCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return CanadaPostSmallCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }

    public static function defaultQuoteSettings()
    {
        return array_merge(self::getProvidersCommonQuoteSettings(),
            array(
                'domestic_select_all' => true,
                'us_select_all' => true,
                'international_select_all' => true,
                'services' => array(
                    'domestic' => array(
                        'canada_regular_parcel' => true,
                        'canada_expedited_parcel' => true,
                        'canada_xpresspost' => true,
                        'canada_xpresspost_certified' => true,
                        'canada_priority' => true,
                        'canada_library_materials' => true,
                    ),
                    'us' => array(
                        'canada_expedited_parcel_usa' => true,
                        'canada_priority_worldwide_envelope' => true,
                        'canada_priority_worldwide_pak_usa' => true,
                        'canada_priority_worldwide_parcel_usa' => true,
                        'canada_small_packet_usa_air' => true,
                        'canada_tracked_packet_usa' => true,
                        'canada_tracked_packet_usa_lvm' => true,
                        'canada_xpresspost_usa' => true,
                    ),
                    'international' => array(
                        'canada_xpresspost_international' => true,
                        'canada_international_parcel_air' => true,
                        'canada_international_parcel_surface' => true,
                        'canada_priority_worldwide_envelope_int' => true,
                        'canada_priority_worldwide_pak_int' => true,
                        'canada_priority_worldwide_parcel_int' => true,
                        'canada_small_packet_international_air' => true,
                        'canada_small_packet_international_surface' => true,
                        'canada_tracked_packet_international' => true,
                    ),
                ),
                'markups' => array(
                    'canada_regular_parcel_mark' => null,
                    'canada_expedited_parcel_mark' => null,
                    'canada_xpresspost_mark' => null,
                    'canada_xpresspost_certified_mark' => null,
                    'canada_priority_mark' => null,
                    'canada_library_materials_mark' => null,
                    'canada_expedited_parcel_usa_mark' => null,
                    'canada_priority_worldwide_envelope_mark' => null,
                    'canada_priority_worldwide_pak_usa_mark' => null,
                    'canada_small_packet_usa_air_mark' => null,
                    'canada_tracked_packet_usa_mark' => null,
                    'canada_tracked_packet_usa_lvm_mark' => null,
                    'canada_xpresspost_usa_mark' => null,
                    'canada_xpresspost_international_mark' => null,
                    'canada_international_parcel_air_mark' => null,
                    'canada_international_parcel_surface_mark' => null,
                    'canada_priority_worldwide_envelope_int_mark' => null,
                    'canada_priority_worldwide_pak_int_mark' => null,
                    'canada_priority_worldwide_parcel_int_mark' => null,
                    'canada_small_packet_international_air_mark' => null,
                    'canada_small_packet_international_surface_mark' => null,
                    'canada_tracked_packet_international_mark' => null,
                ),
                'hazardous_material_fee' => null,
                'handling_fee' => null,
                'negotiated_rates' => 1,
                'quote_details' => 1,
            )
        );
    }

}
