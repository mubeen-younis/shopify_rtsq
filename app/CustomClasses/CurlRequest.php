<?php

namespace App\CustomClasses;


/**
 * Class CurlRequest
 * @package App
 */
/**
 * @author Saif  <saif@eniture-dev.com>
 */
class CurlRequest
{
    /**
     * @var array
     */
    protected $curlResponse = array();

    /**
     * @param $endPoint
     * @param $request
     * @param $header
     * @param $method
     * @return array
     */

    public function enSingleCurlRequest($endPoint, $request, $header, $method, $showHeaders = true)
    {
        $curl = curl_init();
        curl_setopt($curl, CURLOPT_URL, $endPoint);
        curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);

        if ($method != 'GET') {
            // curl_setopt($soap_do, CURLOPT_POST, true);
            curl_setopt($curl, CURLOPT_CUSTOMREQUEST, $method);
            curl_setopt($curl, CURLOPT_POSTFIELDS, $request);
        }
        curl_setopt($curl, CURLOPT_HTTPHEADER, $header);
        //    curl_setopt($soap_do, CURLOPT_RETURNTRANSFER, 1);
        //    curl_setopt($soap_do, CURLOPT_VERBOSE, 1);
        //    curl_setopt($soap_do, CURLOPT_HEADER, 1);
//        curl_setopt($soap_do, CURLOPT_TIMEOUT, 5);


        if ($showHeaders == true) {
            curl_setopt($curl, CURLOPT_FAILONERROR, true);
        }
        $result = curl_exec($curl);
        if (curl_errno($curl)) {
            $error_msg = curl_error($curl);
            $this->curlResponse['status'] = false;
            $this->curlResponse['response'] = $error_msg;
            return $this->curlResponse;
        }
        curl_close($curl);
        $this->curlResponse['status'] = true;
        $this->curlResponse['response'] = $result;
        return $this->curlResponse;

    }

    /**
     * @param $requestArr
     * @param $method
     * @param null $desc
     * @return array
     */
    public function enMultiCurl($requestArr, $method)
    {
        $chs = [];
        // create array for responses
        $responses = [];
        // init curl multi handle
        $mh = curl_multi_init();
        // create running flag
        $running = null;

        // cycle through requests and set up
        foreach ($requestArr as $key => $request) {

            $requestData = $request['request'];
            $header = $request['headers'];
            $hittingUrl = $request['endpoint'];
            // dd($requestData, $header, $hittingUrl);
            // init individual curl handle
            $chs[$key] = curl_init();
            // set url
            curl_setopt($chs[$key], CURLOPT_URL, $hittingUrl);
            // check for post data and handle if present
            if ($method == "POST") {
                curl_setopt($chs[$key], CURLOPT_POST, 1);
                curl_setopt($chs[$key], CURLOPT_POSTFIELDS, $requestData);
            }
            curl_setopt($chs[$key], CURLOPT_RETURNTRANSFER, 1);
            curl_setopt($chs[$key], CURLOPT_SSL_VERIFYPEER, false);
            curl_setopt($chs[$key], CURLOPT_SSL_VERIFYHOST, 0);
            curl_setopt($chs[$key], CURLOPT_HTTPHEADER, $header);

            /*
             * execute Curl Reqeusst
             */
            curl_multi_add_handle($mh, $chs[$key]);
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

    /**
     * @param $endPoint
     * @param $request
     * @param $header
     * @param $method
     * @param null $desc
     * @return array
     */
    public function customRequestForCursorBaseShopify($endPoint, $request, $header, $method, $desc = null)
    {
        $soap_do = curl_init();
        $headers = [];
        curl_setopt($soap_do, CURLOPT_URL, $endPoint);
        curl_setopt($soap_do, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($soap_do, CURLOPT_HTTPHEADER, $header);
        curl_setopt($soap_do, CURLOPT_HEADERFUNCTION,
            function ($curl, $header) use (&$headers) {
                $len = strlen($header);
                $header = explode(':', $header, 2);
                if (count($header) < 2) // ignore invalid headers
                    return $len;

                $headers[strtolower(trim($header[0]))][] = trim($header[1]);
                return $len;
            }
        );
//        curl_setopt($soap_do, CURLOPT_TIMEOUT, 5);


        curl_setopt($soap_do, CURLOPT_FAILONERROR, true);
        $result = curl_exec($soap_do);
        //dd($result);
        if (curl_errno($soap_do)) {
            $error_msg = curl_error($soap_do);
            $this->curlResponse['status'] = false;
            $this->curlResponse['response'] = $error_msg;
            return $this->curlResponse;
        }

        curl_close($soap_do);
        $this->curlResponse['status'] = true;
        $this->curlResponse['response'] = $result;
        $this->curlResponse['headers'] = $headers;

        return $this->curlResponse;

    }


}
