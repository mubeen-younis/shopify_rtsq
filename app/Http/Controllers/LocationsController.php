<?php

namespace App\Http\Controllers;

use App\Constants\Constants;
use App\CustomClasses\CurlRequest;
use App\Jobs\TestJob;
use App\Models\Configuration;
use App\Models\Locations;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class LocationsController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public $curlRequest;

    public function __construct()
    {
        $this->curlRequest = new CurlRequest();
    }

    public function getLocations(Request $request)
    {
        $storeId = $request->store_id;
        $warehouses = Locations::locations(['type' => Constants::WAREHOUSE, 'store_id' => $storeId]);
        $dropships = Locations::locations(['type' => Constants::DROPSHIP, 'store_id' => $storeId]);
        return responseContent(arrayOfResponse(false, '', ['warehouses' => $warehouses,
            'dropships' => $dropships]));
    }

    public function warehouses()
    {
        $warehouses = Locations::where('type', '=', Constants::WAREHOUSE)->get();
        if (!blank($warehouses)) {
            return responseContent(arrayOfResponse(false, '', ['warehouses' => $warehouses]));
        }
        return responseContent(arrayOfResponse(true, 'No warehouse found'));
    }

    public function dropships()
    {
        $dropships = Locations::where('type', '=', Constants::DROPSHIP)->get();
        if (!blank($dropships)) {
            return responseContent(arrayOfResponse(false, '', ['dropships' => $dropships]));
        }
        return responseContent(arrayOfResponse(true, 'No dropships found'));
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param \Illuminate\Http\Request $request
     * @return \Illuminate\Http\Response
     */
    public function store(Request $request)
    {
        $rules = [
            'city' => 'required',
            'state' => 'required',
            'zip_code' => 'required',
            'country' => 'required',
            'location_type' => 'required',
        ];

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return responseContent(arrayOfResponse(true, 'Validation Errors', [], $validator->errors()->all()));
        }

        if (isset($request->location_type) && $request->location_type == Constants::WAREHOUSE) {
            $resp = $this->saveWarehouseAddress($request);
        } elseif (isset($request->location_type) && $request->location_type == Constants::DROPSHIP) {
            $resp = $this->saveDropshipAddress($request);
        } else {
            return responseContent(arrayOfResponse(true, 'Request Not Properly Formatted', []));
        }

        return responseContent($resp);
    }

    /**
     * @param $request
     * @return array
     */
    public function saveWarehouseAddress($request)
    {
        $method = "Added";
        $callBy = "Warehouse";

        if (!empty($request->location_id)) {
            $method = "Updated";
            $location = Locations::where('uuid', $request->location_id)->where('type', Constants::WAREHOUSE)->first();

            if ($location === null) {
                return arrayOfResponse(true, 'Incorrect Location Id');

            }
            // Checking if zipcode matches with current location saved record
            // its important when updating to know whether a zip exists on any other record or not
            if ($location->zip_code != $request->zip_code) {
                if (Locations::where('zip_code', $request->zip_code)->where('type', Constants::WAREHOUSE)->exists()) {
                    return arrayOfResponse(true, 'Warehouse address with this zipcode already exists');
                }
            }
        } else {
            $location = new Locations();

            if (Locations::where('zip_code', $request->zip_code)->where('type', Constants::WAREHOUSE)->exists()) {
                return arrayOfResponse(true, 'Warehouse already exists');
            }
        }

        return $this->saveLocationRequest($location, $request, $method, $callBy);
    }

    /**
     * @param $request
     * @return array
     */
    public function saveDropshipAddress($request)
    {
        $method = "Added";
        $callBy = "Dropship";
        if (!empty($request->location_id)) {
            $method = "Updated";
            $location = Locations::where('uuid', $request->location_id)->where('type', Constants::DROPSHIP)->first();
            if ($location === null) {
                return arrayOfResponse(true, 'Incorrect Location Id');
            }
            // Checking if zipcode matches with current location saved record
            // its important when updating to know whether a zip exists on any other record or not
            if ($location->zip_code != $request->zip_code) {
                if (Locations::where('zip_code', $request->zip_code)->where('type', Constants::DROPSHIP)->exists()) {
                    return arrayOfResponse(true, 'Dropship address with this zipcode already exists');

                }
            }
        } else {
            $location = new Locations();
            if (Locations::where('zip_code', $request->zip_code)->where('type', Constants::DROPSHIP)->exists()) {
                return arrayOfResponse(true, 'Dropship already exists');
            }
        }
        return $this->saveLocationRequest($location, $request, $method, $callBy);
    }

    /**
     * @param $location
     * @param $request
     * @param $method
     * @param $callBy
     * @return array
     */
    public function saveLocationRequest($location, $request, $method, $callBy)
    {
        if (empty($request->nickname)) {
            $nickname = $request->zip_code . '_' . $request->city . '_' . $request->state;
        } else {
            $nickname = $request->nickname;
        }
        try {
            /*  if (Locations::where('id', $request->id)->exists()) {
                  $location = Locations::where('id', $request->id)->first();
              }*/
            $location->nickname = $nickname;
            if (!$location->exists) {
                $location->uuid = Str::orderedUuid()->toString();
            }
            $location->store_id = $request->store_id;
            $location->type = $request->location_type;
            $location->zip_code = $request->zip_code;
            $location->city = $request->city;
            $location->state = $request->state;
            $location->country = $request->country;

            $location->address = $request->address;
            $location->apartment = $request->apartment;
            // Removing extra data from request
            $additionals = $request->except(['location_id', 'zip_code', 'city', 'state',
                'country', 'address', 'apartment', 'store_id', 'store_url', 'location_type']);
            $location->additionals = jsonEncode($additionals);
            $additionals =
                /*         $additionals = [
                             'instore_pickup' => $request->enable_instore ?? '',
                             'local_delivery' => $request->enable_ld ?? '',
                             'ld_enable_supress' => $request->ld_enable_supress ?? '',
                             'instore_pickup_data' => [
                                 'miles' => $request->instore_miles ?? '',
                                 'postalCodes' => !empty($request->instore_zipcodes) ? implode(',', $request->instore_zipcodes) : '',
                                 'checkout_description' => $request->instock_description ?? '',
                             ],
                             'local_delivery_data' => [
                                 'miles' => $request->ld_miles ?? '',
                                 'postalCodes' => !empty($request->ld_zipcodes) ? implode(',', $request->ld_zipcodes) : '',
                                 'local_delivery_fee' => $request->ld_fee ?? '',
                                 'checkout_description' => $request->ld_description ?? '',
                             ],
                         ];*/


                $location->save();
            return arrayOfResponse(false, 'Successfully ' . $method . ' ' . $callBy . ' Address', ['location_id' => $location->uuid]);
        } catch (\Exception $exception) {
            return arrayOfResponse(true, $exception->getMessage());
        }

    }


    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function getLocation(Request $request)
    {
        return Locations::getLocationByUuId($request->location_id);
    }


    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function deleteLocation(Request $request)
    {
        if (empty($request->location_id)) {
            return responseContent(arrayOfResponse(true, 'No location Id'));
        }
        if (Locations::where('uuid', $request->location_id)->exists()) {
            Locations::where('uuid', $request->location_id)->delete();
            return responseContent(arrayOfResponse(false, 'Location deleted successfully'));
        } else {
            return responseContent(arrayOfResponse(true, 'No location exists against this Id'));
        }
    }

    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function getLocationFromZip(Request $request)
    {
        $zipCode = $request->zip_code;
        if (empty($zipCode)) {
            return responseContent(arrayOfResponse(true, 'No valid zip Code provided'));
        }

        // TODO: Will Get Configuration Key From DB
        // $apiKey=Configuration::getKeyValue('google_api_key');
        $apiKey = 'AIzaSyADPlm4GliK0B0HpHn6kKLJ2XAH7b3hd2w';
        $url = "https://maps.googleapis.com/maps/api/geocode/json?address=" . urlencode($zipCode) . "&key=" . $apiKey;
        $zipcodeDetail = $this->curlRequest->enSingleCurlRequest($url, [], [], 'GET', false);
        /*  if ($zipcodeDetail['info']['http_code'] != 200) {
              return responseContent(arrayOfResponse(true, 'Unable to connect to server'));
          }*/

        $mapResult = jsonDecode($zipcodeDetail['response'], true);

        if (isset($mapResult['error_message']) || $mapResult['status'] != 'OK') {
            return responseContent(arrayOfResponse(true, isset($mapResult['error_message']) ? $mapResult['error_message'] : " Zero Results"));
        }
        $city = [];
        $state = "";
        $country = "";
        if (count($mapResult['results']) > 0) {
            //dd($mapResult['results']);
            $arrComponents = $mapResult['results'][0]['address_components'] ?? [];
            if (isset($mapResult['results'][0]['postcode_localities'])) {
                foreach ($mapResult['results'][0]['postcode_localities'] as $index => $component) {
                    $city[] = $component;
                }
            } elseif ($arrComponents) {
                foreach ($arrComponents as $index => $component) {
                    $type = $component['types'][0];
                    if ($type == "sublocality_level_1" || $type == "locality") {
                        $city[] = trim($component['long_name']);
                    }
                }
            }
            if ($arrComponents) {
                $country = '';
                $state = '';
                foreach ($arrComponents as $index => $stateApp) {
                    $type = $stateApp['types'][0];
                    if ($state == "" && ($type == "administrative_area_level_1")) {
                        $state = trim($stateApp['short_name']);
                    }
                    if ($country == "" && ($type == "country")) {
                        $country = trim($stateApp['short_name']);
                    }
                }
            }
            return responseContent(arrayOfResponse(false, '', ['postal_code' => $zipCode, 'city' => $city, 'state' => $state, 'country' => $country]));
        } else {
            return responseContent(arrayOfResponse(true, 'Something Went Wrong'));
        }
    }

    public function testJob()
    {
        // TODO: Need to have SUpervisor Installed on server to execute queues , if we dispatch without afterresponse
        // TestJob::dispatch();
        //TestJob::dispatchAfterResponse();
        dispatch(new TestJob())->afterResponse();
        Log::info('Dispatch executed');
        echo 23;
    }

    public function testHit()
    {
        return response()->json(['jfjjff']);
    }
}
