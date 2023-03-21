<?php


namespace App\CustomClasses\LocationGroups;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\Models\DistanceLookup;
use Illuminate\Support\Facades\Log;

class GetDistance
{

    /**
     * Find the distance between origins and destination address.
     *
     * 1. First we check the record in the database agains origin and destination combination.
     * 2. If record found then we update the record by incrementing the lookup_count by 1. Then we return this
     *    record to use as distance. We loop through all the origin with destination to find the recode from the
     *    database if not found then we make an array of these combination and sends the request to Google API.
     * 3. If API returns the response then we save these distance record to database for future use.
     *
     * @param      $origins
     * @param      $destination
     * @param bool $no_res
     *
     * @return array|bool|false|string
     */
    public static function findDistance($origins, $destination)
    {
        // Contain the origins string as a url which will be passed to Google API to find the distance.
        $originUrl = '';

        // Combinations against we will get the distance from the API.
        $enabledCombinations = [];

        // Holds the distance got from database
        $distanceRows = [];

        $destinationUrl = urlencode(
            trim($destination->city) . ' ' .
            trim($destination->province) . ' ' .
            trim($destination->postal_code) . ' ' .
            trim($destination->country)
        );

        // if origin is array then execute following logic.
        if (is_array($origins)) {
            // loop through all the origins and get the distance from the database against origin and destination.
            foreach ($origins as $origin) {
                // Get the distance row from database
                $distance = DistanceLookup::getDistanceData($origin['zip'], $destination->postal_code);

                if (count($distance)) {
                    $distanceRows[] = $distance;
                } else {
                    // if not found then make origin url string
                    $originUrl .= urlencode("{$origin['city']}  {$origin['state']} {$origin['zip']}|");
                    // Make combination
                    $enabledCombinations[] = ['origin_zip' => $origin['zip'], 'destination_zip' => $destination->postal_code];
                }
            }
            // If origin url is set, then we right trim the '|' sign from the string. There can be multiple origins in
            // url string.
            // i.e. 'Chicago+IL+60701+US|Chicago+IL+60701+US|' to 'Chicago+IL+60701+US|Chicago+IL+60701+US'
            if ($originUrl != '') {
                // remove '|' form right of the string
                $originUrl = rtrim($originUrl, '|');
            }

            /*-----------Error log-------------------*/
            Log::info('Distance from database' . json_encode($distanceRows));
            Log::info('Zips combination ready to send to Google API' . json_encode($enabledCombinations));
            if (isset($_GET['show_error'])) {
                echo '<pre>';
                echo '<============== Distance rows from database: =====================>';
                dump($distanceRows);

                echo '<============== Combinations to send the request to Google API: =====================>';
                dump($enabledCombinations);
                echo '</pre>';
            }
            /*----------Error log--------------------*/

        }

        $apiKey = Constant::GOOGLE_DISTANCE_MATRIX_API_KEY;
        $detail = '';

        /* API Call */
        if ($originUrl != '') {
            $distanceObj = (new self)->getDistanceFromGoogleApi($originUrl, $destinationUrl, $apiKey);
        }
        if (isset($distanceObj) && $distanceObj != 'server_error') {
            Log::info('Google api Distance Object :' . $distanceObj);
            $detail = jsonDecode($distanceObj);
        } else {
            Log::info('Error From Google api :');
            $googleApiError = true;
        }

        // Declare an array for holding final array.
        $finalDistance = [];

        // Details contains the response from the Google API, So if that is set then we insert these records to database
        // for future use.
        // $enabledCombinations are the zips combs that are not exists in database.
        Log::info('Lookup Details ' . jsonEncode($detail) . 'Lookup combinations' . jsonEncode($enabledCombinations));
        // if (isset($detail) && !empty($enabledCombinations)) {
        //     // insert distance data to database (distance_lookup)
        //     $finalDistance = DistanceLookup::insertDistanceData($detail, $enabledCombinations);
        // }


        // If there we found data from the database then merge both the arrays.
        if (!empty($distanceRows)) {
            $finalDistance = array_merge($finalDistance, $distanceRows);
        }

        if (isset($_GET['show_error'])) {
            echo '<pre>';
            echo '<============== Distance from database: =====================>';
            dump($distanceRows);

            echo '<============== Distance from API: ==========================>';
            dump($detail);

            echo '<============== Final distance: =====================>';
            dump($finalDistance);
            echo '</pre>';
        }
        //return the final array of distance
        return $finalDistance;
    }

    public function getDistanceFromGoogleApi($origin, $destination, $apiKey)
    {
        $url = Endpoints::distanceMatrixUrl();
        $url .= "origins=" . $origin . "&";
        $url .= "destinations=" . $destination . "&";
        $url .= "key=" . $apiKey;
//            error_log('$url:' . json_encode($url));
        $headers = array(
            "Content-type: text/xml;charset=\"utf-8\"",
            "Accept: text/xml",
            "Cache-Control: no-cache",
            "Pragma: no-cache",
        );
        $ch = curl_init();
        // set url
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_TIMEOUT, 180);
        // array of values
        //return the transfer as a string
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, 0);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        // $output contains the output string
        $response = curl_exec($ch);
        // close curl resource to free up system resources
        $respInfo = curl_getinfo($ch);
        curl_close($ch);
//            error_log('$response:' . json_encode($response));
        Log::info('Lookup Response ' . jsonEncode($response) . ' Resp Info' . jsonEncode($respInfo));

        if ($respInfo['http_code'] == 200) {
            return $response;
        } else {
            return 'server_error';
        }
    }
}
