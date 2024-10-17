<?php

namespace App\Http\Controllers;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Jobs\TestJob;
use App\Models\AddressDetailFromZipCache;
use App\Models\Locations;
use App\Models\LocationSetting;
use App\Models\PackagingCache;
use App\Models\ProductSettings;
use App\Models\ShopifyLocations;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Throwable;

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

    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function getLocations(Request $request)
    {
        $storeId = $request->store_id;
        $shop = $request->store_url;
        //1 for apps warehouse and locations and 2 for Shopify Locations
        $useLocation = LocationSetting::getLocationSetting($storeId);

        $warehouses = Locations::locations(['type' => Constant::WAREHOUSE, 'store_id' => $storeId]);
        $dropships = Locations::locations(['type' => Constant::DROPSHIP, 'store_id' => $storeId]);
        //Getting Shopify locations from shopify
        $shopifyLocations = $this->getShopifyLocations($shop);
        return responseContent(arrayOfResponse(false, '', [
            'use_location' => $useLocation,
            'warehouses' => $warehouses,
            'dropships' => $dropships,
            'shopify_locations' => $shopifyLocations]));
    }

    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function addOrUpdateLocationSetting(Request $request)
    {
        try {

            $storeId = $request->store_id;
            $useLocationValue = $request->useLocationType ?? 1;
            $locationSetting = LocationSetting::addOrUpdateLocationSetting($storeId, $useLocationValue);

            return responseContent(arrayOfResponse(false, 'Location settings changed successfully', [
                'use_location' => $locationSetting]));

        } catch (\Exception|Throwable $exception) {

            Log::info('Exception on updating location setting value ' . jsonEncode(getExceptionLogArr($exception)));
            return responseContent(arrayOfResponse(true, $exception->getMessage(), [
                'use_location' => 1]));

        }


    }

    /**
     * @param $shop
     * @return array
     */
    public function getShopifyLocations($shop)
    {
        try {
            $locationDetails = (new ShopifyFunctions())->getStoreLocations($shop);
            $locationDetails = (new CurlRequest())->enSingleCurlRequest($locationDetails['endpoint'],
                $locationDetails['request'], $locationDetails['headers'], $locationDetails['method'], false);
            $locationDetails = jsonDecode($locationDetails['response'], true);
            return $locationDetails['locations'] ?? [];
        } catch (\Exception|Throwable $exception) {
            Log::info('Exception on getting Shopify Locations : ' . jsonEncode(getExceptionLogArr($exception)));
        }

    }

    public function warehouses()
    {
        $warehouses = Locations::where('type', '=', Constant::WAREHOUSE)->get();
        if (!blank($warehouses)) {
            return responseContent(arrayOfResponse(false, '', ['warehouses' => $warehouses]));
        }
        return responseContent(arrayOfResponse(true, 'No warehouse found'));
    }

    public function dropships()
    {
        $dropships = Locations::where('type', '=', Constant::DROPSHIP)->get();
        if (!blank($dropships)) {
            return responseContent(arrayOfResponse(false, '', ['dropships' => $dropships]));
        }
        return responseContent(arrayOfResponse(true, 'No dropships found'));
    }

    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function getLocationSpecificFields(Request $request)
    {
        $storeId = $request->store_id;
        $locationSpecificData = Locations::getLocationSpecificData($storeId);
        return responseContent(arrayOfResponse(false, '', ['location_specific_data' => $locationSpecificData]));
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param \Illuminate\Http\Request $request
     * @return \Illuminate\Http\Response
     */
    public function store(Request $request)
    {
        // We are adding or updating shopify location
        if (isset($request->submitShopifyLocation) && $request->submitShopifyLocation == "shopify_location") {
            return $this->addOrUpdateShopifyLocation($request);
        }

        $rules = [
            'city' => 'required',
            'state' => 'required',
            'zip_code' => 'required',
            'country' => 'required',
            'location_type' => 'required',
        ];

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return responseContent(arrayOfResponse(true, 'Validation errors', [], $validator->errors()->all()));
        }

        if (isset($request->location_type) && $request->location_type == Constant::WAREHOUSE) {
            $resp = $this->saveWarehouseAddress($request);
        } elseif (isset($request->location_type) && $request->location_type == Constant::DROPSHIP) {
            $resp = $this->saveDropshipAddress($request);
        } else {
            return responseContent(arrayOfResponse(true, 'Request not properly formatted', []));
        }

        //Removing all cached response of store from DB
        PackagingCache::deleteAllPackingCacheOfStore($request->store_id ?? "");

        return responseContent($resp);
    }

    /**
     * @param $request
     * @return ResponseFactory|Response
     */
    public function addOrUpdateShopifyLocation($request)
    {
        $storeID = $request->store_id;
        $shopifyLocationID = $request->location_id ?? null;
        if (blank($shopifyLocationID) || blank($storeID)) {
            return responseContent(arrayOfResponse(true, 'Request not properly formatted'));
        }

        //Removing unneccessary index from the request e.g only getting instore and local delivery
        $formattedRequest = Arr::only($request->all(),
            ['instore_pickup', 'instore_pickup_data', 'local_delivery', 'local_delivery_data', 'suppress_rates']
        );

        ShopifyLocations::addOrUpdateShopifyLocation($shopifyLocationID, $storeID, $formattedRequest);
        return responseContent(arrayOfResponse(false, 'Shopify location updated successfully'));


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
            $location = Locations::where('uuid', $request->location_id)->where('type', Constant::WAREHOUSE)->first();

            if ($location === null) {
                return arrayOfResponse(true, 'Incorrect Location Id');

            }
            // Checking if zipcode matches with current location saved record
            // its important when updating to know whether a zip exists on any other record or not
            if ($location->zip_code != $request->zip_code) {
                if (Locations::where('zip_code', $request->zip_code)
                    ->where('type', Constant::WAREHOUSE)
                    ->where('store_id', $request->store_id)
                    ->exists()) {
                    return arrayOfResponse(true, 'Warehouse address with this zipcode already exists');
                }
            }
        } else {
            $location = new Locations();

            if (Locations::where('zip_code', $request->zip_code)
                ->where('type', Constant::WAREHOUSE)
                ->where('store_id', $request->store_id)
                ->exists()) {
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
            $location = Locations::where('uuid', $request->location_id)->where('type', Constant::DROPSHIP)->first();
            if ($location === null) {
                return arrayOfResponse(true, 'Incorrect Location Id');
            }
            // Checking if zipcode matches with current location saved record
            // its important when updating to know whether a zip exists on any other record or not
            if ($location->zip_code != $request->zip_code) {
                if (Locations::where('zip_code', $request->zip_code)
                    ->where('store_id', $request->store_id)
                    ->where('type', Constant::DROPSHIP)->exists()) {
                    return arrayOfResponse(true, 'Dropship address with this zipcode already exists');

                }
            }
        } else {
            $location = new Locations();
            if (Locations::where('zip_code', $request->zip_code)
                ->where('store_id', $request->store_id)
                ->where('type', Constant::DROPSHIP)->exists()) {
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
            $location->save();
            return arrayOfResponse(false, 'Successfully ' . $method . ' ' . $callBy . ' Address', ['location_id' => $location->uuid, 'nickname' => $nickname]);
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
    public function getShopifyLocation(Request $request)
    {
        $locationID = $request->location_id ?? null;
        $shop = $request->store_url ?? null;

        if (blank($locationID) || blank($shop)) {
            return responseContent(arrayOfResponse(true, 'Invalid request'));
        }

        $locationDetails = (new ShopifyFunctions())->getStoreLocationByID($shop, $locationID);
        $locationDetails = $this->curlRequest->enSingleCurlRequest($locationDetails['endpoint'],
            $locationDetails['request'], $locationDetails['headers'], $locationDetails['method'], false);

        $locationDetails = jsonDecode($locationDetails['response'], true);
        $locationDetails = $locationDetails['location'] ?? [];

        if (blank($locationDetails)) {
            return responseContent(arrayOfResponse(true, 'No location details found against this location ID'));

        }

        $locationDetails = $this->appendAdditionalDBDetails($locationDetails, $locationID);
        return responseContent(arrayOfResponse(false, '', ['location' => $locationDetails]));


    }

    /**
     * @param $locationDetails
     * @param $locationID
     * @return mixed
     */
    public function appendAdditionalDBDetails($locationDetails, $locationID)
    {
        try {
            $locationParamsDB = ShopifyLocations::getLocationByShopifyID($locationID);
            $locationDetails['additionals'] = blank($locationParamsDB) ? jsonEncode($this->defaultAdditionalSettings()) : $locationParamsDB;
            return $locationDetails;
        } catch (\Exception|Throwable $exception) {
            return $locationDetails;
        }

    }

    /**
     * @return array
     */
    public function defaultAdditionalSettings()
    {
        return [
            'instore_pickup' => false,
            'instore_pickup_data' => [
                'miles' => "",
                'postalCodes' => [],
                'checkout_description' => "",
            ],
            'local_delivery' => false,
            'local_delivery_data' => [
                'miles' => "",
                'postalCodes' => [],
                'checkout_description' => "",
                'local_delivery_fee' => "",
            ],
            'suppress_rates' => false,
        ];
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
            $location = Locations::where('uuid', $request->location_id)->first();
            // For Dropshipped Products
            ProductSettings::where('dropship_location', $location->id)->update(['dropship_location' => null]);
            Locations::where('uuid', $request->location_id)->delete();

            PackagingCache::deleteAllPackingCacheOfStore($request->store_id ?? "");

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
        $storeID = $request->store_id;
        $storeURL = $request->store_url;

        if (empty($zipCode)) {
            return responseContent(arrayOfResponse(true, 'No valid zip Code provided'));
        }

        $getAddressFromZip = AddressDetailFromZipCache::getAddressDetailFromZip($zipCode);
        if (!blank($getAddressFromZip)) {
            return responseContent(arrayOfResponse(false, '', ['postal_code' => $getAddressFromZip['postal_code'],
                'city' => jsonDecode($getAddressFromZip['city'], true),
                'state' => $getAddressFromZip['state_code'],
                'country' => $getAddressFromZip['country']]));
        }


        $apiKey = Constant::GOOGLE_LOCATION_API_KEY;
        $url = Endpoints::locationFromZip() . "&address=" . urlencode($zipCode) . "&key=" . $apiKey . "&storeName=" . $storeURL;

        $zipcodeDetail = $this->curlRequest->enSingleCurlRequest($url, [], [], 'GET', false);

        $mapResult = jsonDecode($zipcodeDetail['response'], true);

        Log::info('Google Location from zip request : Endpoint : ' . jsonEncode($url) . " Response from WS " . jsonEncode($mapResult));

        if (isset($mapResult['error']) && $mapResult['error']) {
            return responseContent(arrayOfResponse(true, $mapResult['error_message'] ?? "Zero Results"));
        }

        $city = [];
        $state = "";
        $country = "";

        if (isset($mapResult['results']) && count($mapResult['results']) > 0) {

            $arrComponents = $mapResult['results'][0]['address_components'] ?? [];

            //Getting Cities related to the zip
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

            //Getting State and Country
            if ($arrComponents) {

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

            $detail = ['postal_code' => $zipCode, 'city' => $city, 'state' => $state, 'country' => $country];
            //Caching Address detail in DB
            AddressDetailFromZipCache::saveAddressDetail($detail);

            return responseContent(arrayOfResponse(false, '', $detail));
        } else {
            return responseContent(arrayOfResponse(true, 'Something Went Wrong'));
        }
    }

    public function dropshipConfirmation(Request $request)
    {
        $location = Locations::where('uuid', $request->dropship_id)->first();
        if (blank($location)) {
            return responseContent(arrayOfResponse(false, 'No dropship found'));
        }
        $locationId = $location->id;
        if (ProductSettings::where('dropship_location', $locationId)->exists()) {
            $countOfProducts = ProductSettings::where('dropship_location', $locationId)->count();
            return arrayOfResponse(true, 'If you delete this location, Drop ship settings will be disable against (' . $countOfProducts . ') products.');
        }
        return arrayOfResponse(false, 'No product settings found against this location');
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


}
