<?php

namespace App\CustomClasses;


use App\Models\QuoteSettings;

class CarrierProviders
{
    /**
     * @param array $params
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveQuoteSettings(array $params)
    {
        if (empty($params['installed_provider_id'])) {
            return responseContent(arrayOfResponse(true, 'No installed provider id'));
        }
        $toRemoveKeys = removeCommonKeys();
        $quoteSettings = removeKeyValues($toRemoveKeys, $params);
        return QuoteSettings::addOrUpdateQuoteSettings($params['installed_provider_id'], $quoteSettings);
    }

    /**
     * @param array $params
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function getQuoteSettings(array $params)
    {
        return QuoteSettings::getQuoteSettings($params['installed_provider_id']);
    }

    public static function getRequestArray($endpoint, $request, $headers)
    {
        return ['endpoint' => $endpoint,
            'request' => http_build_query($request), 'headers' => $headers];
    }

    /**
     * @param $provRequestArray
     * @return array
     */
    public static function getQuotesFromWs($provRequestArray)
    {

        $curlResp = self::providersCurl($provRequestArray);
        $groupedResp = self::groupResponseByProvider($curlResp);
        return $groupedResp;
    }

    public static function providersCurl($provRequestArray)
    {
        // dd($provRequestArray);
        $chs = [];
        // create array for responses
        $responses = [];
        // init curl multi handle
        $mh = curl_multi_init();
        // create running flag
        $running = null;

        // cycle through requests and set up
        foreach ($provRequestArray as $provName => $provider) {
            foreach ($provider as $key => $request) {
                $key = $provName . '-' . $key;
                $requestData = $request['request'];
                $header = $request['headers'];
                $hittingUrl = $request['endpoint'];
                // dd($requestData, $header, $hittingUrl);
                // init individual curl handle
                $chs[$key] = curl_init();
                // set url
                curl_setopt($chs[$key], CURLOPT_URL, $hittingUrl);
                // check for post data and handle if present
                curl_setopt($chs[$key], CURLOPT_POST, 1);
                curl_setopt($chs[$key], CURLOPT_POSTFIELDS, $requestData);

                curl_setopt($chs[$key], CURLOPT_RETURNTRANSFER, 1);
                curl_setopt($chs[$key], CURLOPT_SSL_VERIFYPEER, false);
                curl_setopt($chs[$key], CURLOPT_SSL_VERIFYHOST, 0);
                curl_setopt($chs[$key], CURLOPT_HTTPHEADER, $header);

                /*
                 * execute Curl Reqeusst
                 */
                curl_multi_add_handle($mh, $chs[$key]);
            }
        }

        do {
            // execute curl requests
            curl_multi_exec($mh, $running);
        } while ($running > 0);

        // cycle through requests
        foreach ($chs as $key => $ch) {
            $response = curl_multi_getcontent($ch);

            $info = curl_getinfo($ch);

            // Checking if smc3 token is expired earlier then 24 hours then firing request again for multi curl
            $responses[$key] = $response;
            // close individual handle
            curl_multi_remove_handle($mh, $ch);
        }
        // close multi handle
        curl_multi_close($mh);

        // dd($responses);
        return $responses;
    }

    public static function groupResponseByProvider($curlResponse)
    {
        $groupedResponse = [];
        foreach ($curlResponse as $provWithZip => $response) {
            $provWithZip = explode('-', $provWithZip);
            // $provWithZip[0]= Provider Name
            // $provWithZip[1]= Provider Id
            // $provWithZip[2]= Zip Code
            $provWithId = $provWithZip[0] . '-' . $provWithZip[1];
            // [Fedex-1][32550]
            $groupedResponse[$provWithId][$provWithZip[2]] = $response;
        }
        return $groupedResponse;
    }


}
